'use strict';
// #189 isolated candidate, first finite extra-metabolic work law.
// Fictional calibration of an EXTRA work allotment from one actually
// consumed ration, not total food energy, temperature, or a Stamina clone.
// Only a trusted GM witnessed supported resistive stroke may spend it.
const Crypto=require('node:crypto'),Q=require('./typed-quantity'),C=require('./core'),E=require('../engine'),
 Meal=require('./candidate-meal-support'),U=require('./unified'),W=require('./world');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const Tidal=require('./tidal-marrow'),Lantern=require('./lantern-blood'),Scale=require('./hollow-scale-membrane'),Twin=require('./twin-organ-covenant');
const TWIN='candidate-original-coupled-organ-signal-v2';
const SCALE='candidate-original-reversible-scale-contact-v2';
const LIGHT='candidate-original-luminous-interval-v2';
const SOURCE='candidate-original-metabolic-stroke-v2',COOL='candidate-original-metabolic-night-v2';
const ALLOTMENT=120000n,HEAT_LIMIT=60000n,WINDOW=Meal.WINDOW;
const amount=(n)=>Q.make('impact-work',n);
function quantity(x,kind){const n=Q.validate(x);if(x.kind!==kind)throw Error('Incompatible metabolic physical units');return n;}
function actor(s){
 const p=require('./character').candidatePhenotype(s);
 const tidal=Tidal.eligible(p),lantern=Lantern.eligible(p),scale=Scale.eligible(p),twin=Twin.eligible(p),silent=p.loci.some(x=>x.templateId==='silent-furnace-physique'&&x.expression==='expressed');
 return {id:p.source.actorId,expressed:silent&&!require('./congenital-phenotype').tidalMarrow(p)&&!require('./congenital-phenotype').lanternBlood(p)&&!require('./congenital-phenotype').hollowScale(p)&&!p.loci.some(x=>x.templateId.startsWith('twin-organ-covenant')&&x.expression==='expressed'),tidal,lantern,scale,twin};
}
function budget(s,t,spent,heat){
 const row=(s.table.candidateMeals||[]).findLast(x=>x.source.finished<=t);
 const age=row?t-row.source.finished:WINDOW;
 const cap=ALLOTMENT*BigInt(Math.max(0,WINDOW-age))/BigInt(WINDOW);
 const used=row?spent.get(row.seal)||0n:0n;
 return {mealSeal:row?.seal||null,cap,remaining:cap>used?cap-used:0n,heat,
  headroom:HEAT_LIMIT>heat?HEAT_LIMIT-heat:0n};
}
// Fixed calibration; 50% conversion of the EXTRA allotment into
// supported mechanical work. Resistance N times stroke mm equals mJ.
// No arbitrary conversion from Stamina/Qi/Mana, no infinite force at zero travel.
function solve(b,baseline,resistance,distance){
 const f=quantity(baseline,'force'),r=quantity(resistance,'force'),d=quantity(distance,'distance');
 if(f<=0n||r<=f||d<=0n||d>1000n)throw Error('A bounded genuinely extra resistive stroke is required');
 const extra=r-f,work=extra*d,input=2n*work;
 const permittedExtra=f*b.cap/ALLOTMENT;
 if(extra>permittedExtra||input>b.remaining||work>b.headroom)
  throw Error('Actual additional metabolic allocation or thermal headroom insufficient');
 return {extraForce:Q.make('force',extra),distance:Q.make('distance',d),
  additionalMechanicalWork:amount(work),allotmentSpent:amount(input),additionalHeat:amount(work)};
}
function witness(s,w,id,minute,location){
 const d=w?.details;
 if(w?.type!=='story'||typeof w.text!=='string'||w.text.trim().length<25||
  w.day!==E.day({world:{minutes:minute}})||w.time!==E.clock({world:{minutes:minute}})||
  d?.origin!==SOURCE||d.actorId!==id||d.location!==location||
  typeof d.strokeId!=='string'||!/^stroke_[a-z0-9_-]{1,70}$/.test(d.strokeId)||
  d.measuredUnrefinedForce===undefined||d.resistance===undefined||d.distance===undefined||
  d.actualUnrefinedAndSupported!==true||d.actualLocalTissueFit!==true||
  d.actualNutritionSupportsExtraWork!==true||d.actualThermalSupport!==true||
  d.unopposedControlledStroke!==true)
  throw Error('Current original GM-witnessed measured load and supported anatomy required');
 return d;
}
function replay(s){
 const a=actor(s);Meal.read(s);
 const rows=s.table.candidateMetabolicWork||[];
 if(!Array.isArray(rows)||rows.length>4096||rows.length&&!a.expressed&&!a.tidal&&!a.lantern&&!a.scale&&!a.twin)
  throw Error('Invalid original metabolic history');
 const spent=new Map(),ids=new Set(),lightScenes=new Set(),scaleSinks=new Map(),bank=a.tidal?Tidal.start(s.table.candidateMeals||[]):null;let heat=0n,last=-1;
 for(const r of rows){
  const x=r?.source;
  if(!x||r.seal!==hash(x)||x.actorId!==a.id||!Number.isInteger(x.started)||x.started<last||
   !Number.isInteger(x.finished)||x.finished>s.world.minutes||
   !Object.hasOwn(E.LOCATIONS,x.location))throw Error('Unverified original metabolic receipt');
  if(bank){
   if((s.table.candidateMeals||[]).some(m=>m.source.started<x.finished&&m.source.finished>x.started))throw Error('Original marrow work or cooling overlaps actual ration consumption');
   Tidal.advance(bank,x.started);
  }
  if((a.lantern||a.scale||a.twin)&&(s.table.candidateMeals||[]).some(m=>m.source.started<x.finished&&m.source.finished>x.started))throw Error('Original luminous interval overlaps ration consumption');
  if(x.origin===TWIN){
   if(!a.twin)throw Error('Actual two expressed compatible organ loci required');
   const d=twinWitness(x.witness,a.id,x.started,x.location),b=twinBudget(s,x.started,x.finished,spent,heat),expected=Twin.solve(b,d);
   if(ids.has(d.intervalId)||x.witnessHash!==hash(x.witness)||x.finished!==x.started+Twin.MINUTES||x.mealSeal!==b.mealSeal||x.heatBefore!==String(heat)||
    !Number.isSafeInteger(x.staminaBefore)||x.staminaBefore<1||
    x.calendarStaminaCredit!==twinCredit(x.started,x.staminaBefore,x.maxStamina)||
    x.staminaAfter!==x.staminaBefore-1+x.calendarStaminaCredit||!eq(expected,x.result))
    throw Error('Inconsistent original coupled organ expenditure');
   spent.set(b.mealSeal,(spent.get(b.mealSeal)||0n)+Q.validate(expected.substrateSpent));
   heat+=Q.validate(expected.additionalHeat);ids.add(d.intervalId);
  }else if(x.origin===SCALE){
   if(!a.scale)throw Error('Original expressed Hollow-Scale required');
   const d=scaleWitness(x.witness,a.id,x.started,x.location),sink=scaleSink(scaleSinks,d,x.location),expected=Scale.solve(d,HEAT_LIMIT>heat?HEAT_LIMIT-heat:0n,sink.used);
   if(ids.has(d.contactId)||x.witnessHash!==hash(x.witness)||x.finished!==x.started+Scale.MINUTES||x.heatBefore!==String(heat)||
    !Number.isSafeInteger(x.staminaBefore)||x.staminaBefore<Scale.STAMINA||
    x.calendarStaminaCredit!==scaleCalendarCredit(x.started,x.staminaBefore,x.maxStamina)||
    x.staminaAfter!==x.staminaBefore-Scale.STAMINA+x.calendarStaminaCredit||!eq(expected,x.result))
    throw Error('Inconsistent original reversible scale expenditure');
   heat+=Q.validate(expected.additionalHeat);ids.add(d.contactId);
   scaleSinks.set(d.sinkId,{location:x.location,capacity:d.measuredExternalSinkCapacity.value,used:Q.validate(expected.sinkTotalReceived)});
  }else if(x.origin===LIGHT){
   if(!a.lantern)throw Error('Original expressed Lantern-Blood required');
   const d=lightWitness(x.witness,a.id,x.started,x.location),b=lightBudget(s,x.started,x.finished,spent,heat);
   if(ids.has(d.intervalId)||x.witnessHash!==hash(x.witness)||x.finished!==x.started+d.minutes||x.mealSeal!==b.mealSeal||x.heatBefore!==String(heat))throw Error('Inconsistent original luminous interval');
   const expected=Lantern.solve(b,heat,d,d.minutes);
   if(!eq(expected,x.result))throw Error('Inconsistent original luminous expenditure');
   verifyLightScene(s,x,d);
   if(d.sceneCheckId!==null){if(lightScenes.has(d.sceneCheckId))throw Error('Repeated luminous terrain reading');lightScenes.add(d.sceneCheckId);}
   spent.set(b.mealSeal,(spent.get(b.mealSeal)||0n)+Q.validate(expected.substrateSpent));
   heat+=Q.validate(expected.additionalHeat);ids.add(d.intervalId);
  }else if(x.origin===SOURCE){
   if(!a.expressed&&!a.tidal)throw Error('This constitution does not grant an extra mechanical stroke');
   const d=witness(s,x.witness,a.id,x.started,x.location),b=budget(s,x.started,spent,heat);
   if(ids.has(d.strokeId)||x.witnessHash!==hash(x.witness)||x.finished!==x.started+1||
    x.mealSeal!==b.mealSeal||!Number.isInteger(x.staminaBefore)||x.staminaBefore<1||
    x.staminaAfter!==x.staminaBefore-1+(bank?calendarCredit(x.started,x.staminaBefore,x.maxStamina):0)||x.heatBefore!==String(heat))
    throw Error('Inconsistent original metabolic stroke');
   if(bank?x.marrowProtocol!==1||x.marrowMealPrefix!==marrowMealPrefix(s,x.started)||x.calendarStaminaCredit!==calendarCredit(x.started,x.staminaBefore,x.maxStamina):x.marrowProtocol!==undefined||x.marrowMealPrefix!==undefined||x.calendarStaminaCredit!==undefined||x.maxStamina!==undefined||d.tidalMarrowLoad!==undefined)throw Error('Original metabolic constitution source differs');
   const expected=bank?Tidal.solve(bank,heat,b,d):solve(b,d.measuredUnrefinedForce,d.resistance,d.distance);
   if(!eq(expected,x.result))throw Error('Inconsistent original metabolic expenditure');
   const used=quantity(expected.allotmentSpent,'impact-work');
   if(bank)Tidal.debit(bank,used);else spent.set(b.mealSeal,(spent.get(b.mealSeal)||0n)+used);
   heat+=quantity(expected.additionalHeat,'impact-work');ids.add(d.strokeId);
  }else if(x.origin===COOL){
   if(heat===0n||!Number.isInteger(x.hours)||x.hours<8||x.hours>12||x.finished!==x.started+x.hours*60||
    E.LOCATIONS[x.location]?.biome!=='settlement'||x.heatBefore!==String(heat)||x.heatAfter!=='0')
    throw Error('Inconsistent original completed cooling night');
   heat=0n;
  }else throw Error('Unknown original metabolic receipt');
  last=x.finished;
 }
 if(a.lantern&&Object.values(s.table.sceneChecks||{}).some(x=>x.lanternLight!==undefined&&!lightScenes.has(x.checkId)))throw Error('Missing paid luminous reading interval');
 if(bank)Tidal.advance(bank,s.world.minutes);
 return {a,rows,ids,heat,spent,bank,scaleSinks,b:budget(s,s.world.minutes,spent,heat)};
}
function read(s){
 const {a,rows,b,bank,spent,heat}=replay(s),light=a.lantern?lightBudget(s,s.world.minutes,s.world.minutes,spent,heat):null,twin=a.twin?twinBudget(s,s.world.minutes,s.world.minutes,spent,heat):null;
 return {expressed:a.expressed||a.tidal||a.lantern||a.scale||a.twin,...(a.tidal?{constitution:'tidal-marrow'}:a.lantern?{constitution:'lantern-blood'}:a.scale?{constitution:'hollow-scale-membrane'}:a.twin?{constitution:'twin-organ-covenant'}:{}),mealSeal:b.mealSeal,availableExtraAllotment:amount(bank?bank.stored:a.expressed?b.remaining:0n),
  accountedAdditionalHeat:amount(b.heat),accountedHeatHeadroom:amount(a.expressed||bank||light||a.scale||twin?b.headroom:0n),...(bank?{marrow:Tidal.snapshot(bank)}:{}),...(light?{luminous:{mealSeal:light.mealSeal,availableSubstrate:amount(light.remaining),maximumSubstrate:amount(Lantern.ALLOTMENT),noStoredActiveLight:true,actualBodyTemperature:null}}:{}),
  ...(a.scale?{membrane:{microstructure:'resting',retainedHeat:amount(0n),maximumLocalRange:amount(Scale.MAX_LOCAL),actualTemperature:null,noPassiveProtection:true}}:{}),
  ...(twin?{coupledOrgans:{mealSeal:twin.mealSeal,availableSharedSubstrate:amount(twin.remaining),actualOngoingSignal:false,actualDetection:null,noPassiveSense:true}}:{}),
  extraWorkOnly:true,actualTotalNutrition:null,actualBodyTemperature:null,
  actualGeneralOutput:null,sourceCount:rows.length};
}
// A saturated bank can have the same stock after a prior meal is removed.
// Bind the whole completed ration prefix, including overflow, not just
// the latest receipt or net balance. Later meals cannot alter this proof.
function marrowMealPrefix(s,minute){return hash((s.table.candidateMeals||[]).filter(m=>m.source.finished<=minute).map(m=>m.seal));}
function calendarCredit(minute,before,max){
 if(!Number.isSafeInteger(max)||max<before||max>100000)throw Error('Original marrow Stamina capacity required');
 return Math.floor(minute/1440)===Math.floor((minute+1)/1440)?0:Math.min(5,max-before+1);
}
function stroke(s,params={}){
 // Tidal releases are atomic, including midnight crossings and replay.
 if(actor(s).tidal)return C.atomic(s,t=>strokeOriginal(t,params));
 return strokeOriginal(s,params);
}
function strokeOriginal(s,{witnessIndex,...extra}={}){
 const r=replay(s),c=s.table.combatants?.player,minute=s.world.minutes,location=s.world.location;
 if(Object.keys(extra).length||(!r.a.expressed&&!r.a.tidal)||r.rows.length>=4096||s.battle||s.encounter||
  !Number.isInteger(witnessIndex)||!c||c.status!=='ok'||c.stamina!==s.player.stamina||c.stamina<1||
  c.wounds.some(n=>n>0)||c.conditions?.length||s.player.conditions?.length||
  s.player.meridian.stage||s.player.arcane.coreIgnited||s.player.arcane.circles||
  s.player.soul.phase||s.player.body.cycles.length||s.player.rift.step||
  s.player.humanEvolution.stage||s.player.humanEvolution.traits?.length||
  s.player.origin?.stableTraits?.length)
  throw Error('Fit unrefined expressed constitution and actual original work source required');
 const w=structuredClone(s.log[witnessIndex]),d=witness(s,w,r.a.id,minute,location);
 if(r.ids.has(d.strokeId))throw Error('Original work stroke already resolved');
 if(!r.bank&&d.tidalMarrowLoad!==undefined)throw Error('Original expressed Tidal Marrow required');
 const result=r.bank?Tidal.solve(r.bank,r.heat,r.b,d):solve(r.b,d.measuredUnrefinedForce,d.resistance,d.distance);
 const stamina=s.player.stamina,maxStamina=s.player.maxStamina,credit=r.bank?calendarCredit(minute,stamina,maxStamina):0;
 if(r.bank&&c.maxStamina!==maxStamina)throw Error('Original marrow body capacity must be reconciled');
 s.player.stamina--;c.stamina=s.player.stamina;
 E.advance(s,1);W.finalizeTime(s,minute);U.sync(s,{source:'legacy'});
 if(r.bank&&s.player.stamina!==stamina-1+credit)throw Error('Another original Stamina event during marrow work needs reconciliation');
 const source={origin:SOURCE,actorId:r.a.id,location,started:minute,finished:s.world.minutes,
  witness:w,witnessHash:hash(w),mealSeal:r.b.mealSeal,staminaBefore:stamina,staminaAfter:s.player.stamina,
  heatBefore:String(r.heat),result,...(r.bank?{marrowProtocol:1,marrowMealPrefix:marrowMealPrefix(s,minute),maxStamina,calendarStaminaCredit:credit}:{})};
 (s.table.candidateMetabolicWork||=[]).push({source,seal:hash(source)});
 C.event(s,'world','The supported resistive stroke is completed under the measured load.',{
  origin:SOURCE,strokeId:d.strokeId,additionalWork:result.additionalMechanicalWork,noGeneralCombatOutput:true});
 return {completed:true,strokeId:d.strokeId,...result,staminaSpent:1,minutes:1,metabolic:read(s)};
}
function beforeNight(s,location,hours){
 if(s.mechanicsVersion!==2||E.LOCATIONS[location]?.biome!=='settlement')return null;
 const r=replay(s);if((!r.a.expressed&&!r.a.tidal&&!r.a.lantern&&!r.a.scale&&!r.a.twin)||r.heat===0n)return null;
 if(r.rows.length>=4096)throw Error('Original metabolic history requires reconciliation');
 return {origin:COOL,actorId:r.a.id,location,hours,started:s.world.minutes,
  finished:s.world.minutes+hours*60,heatBefore:String(r.heat),heatAfter:'0'};
}
function afterNight(s,source){
 if(!source)return;
 if(source.finished!==s.world.minutes)throw Error('Original completed night required for cooling');
 (s.table.candidateMetabolicWork||=[]).push({source,seal:hash(source)});
 read(s);
}
function lightBudget(s,minute,end,spent,heat){
 return {...Lantern.budget(s.table.candidateMeals||[],minute,spent,end),headroom:HEAT_LIMIT>heat?HEAT_LIMIT-heat:0n};
}
function lightWitness(w,actorId,minute,location){
 const d=w?.details;
 if(w?.type!=='story'||typeof w.text!=='string'||w.text.trim().length<25||w.day!==E.day({world:{minutes:minute}})||w.time!==E.clock({world:{minutes:minute}})||
  d?.origin!==LIGHT||d.actorId!==actorId||d.location!==location||typeof d.intervalId!=='string'||!/^light_[a-z0-9_-]{1,70}$/.test(d.intervalId)||
  !(d.sceneCheckId===null||typeof d.sceneCheckId==='string')||!Number.isSafeInteger(d.minutes)||d.minutes<1||d.minutes>Lantern.MAX_MINUTES)
  throw Error('Actual current original GM-witnessed luminous interval required');
 return d;
}
function prepareLight(s,witnessIndex,scene=null){
 const r=replay(s),c=s.table.combatants?.player,minute=s.world.minutes,location=s.world.location;
 if(!r.a.lantern||r.rows.length>=4096||s.battle||s.encounter||!Number.isInteger(witnessIndex)||!c||c.status!=='ok'||
  c.stamina!==s.player.stamina||c.stamina<1||c.wounds.some(n=>n>0)||c.conditions?.length||s.player.conditions?.length||
  s.player.humanEvolution?.stage||s.player.humanEvolution?.traits?.length||s.player.origin?.stableTraits?.length||
  s.player.meridian.stage||s.player.arcane.coreIgnited||s.player.arcane.circles||s.player.soul.phase||s.player.body.cycles.length||s.player.rift.step)
  throw Error('Current supported isolated Lantern-Blood anatomy required');
 const w=structuredClone(s.log[witnessIndex]),d=lightWitness(w,r.a.id,minute,location);
 if(r.ids.has(d.intervalId)||d.sceneCheckId!==(scene?.checkId??null)||scene&&(scene.origin!=='engine-local-scene'||scene.method!=='reading'||scene.minutes!==d.minutes||scene.location!==location))
  throw Error('One actual distinct luminous interval and original local reading required');
 const b=lightBudget(s,minute,minute+d.minutes,r.spent,r.heat),result=Lantern.solve(b,r.heat,d,d.minutes);
 return {origin:LIGHT,actorId:r.a.id,location,started:minute,finished:minute+d.minutes,witness:w,witnessHash:hash(w),mealSeal:b.mealSeal,heatBefore:String(r.heat),result};
}
function verifyLightScene(s,x,d){
 if(d.sceneCheckId===null){if(x.scene!==undefined)throw Error('Standalone light cannot grant a check');return;}
 const a=s.table?.sceneChecks?.[d.sceneCheckId],v=x.scene;
 if(!a||a.origin!=='engine-local-scene'||a.method!=='reading'||a.used!==true||a.location!==x.location||a.checkedAtMinute!==x.started||a.minutes!==d.minutes||
  !v||v.eventHash!==a.eventHash||!eq(a.lanternLight,v)||hash(a.observationEvent)!==a.eventHash||!Number.isInteger(v.attribute)||v.attribute<1||v.attribute>30||!Number.isInteger(v.rank)||v.rank<0||v.rank>5||v.baseModifier!==Math.floor((v.attribute-10)/2)+2*v.rank||
  v.rollEvent?.type!=='roll'||v.rollEvent.day!==E.day({world:{minutes:x.started}})||v.rollEvent.time!==E.clock({world:{minutes:x.started}})||v.rollEventHash!==hash(v.rollEvent)||!eq(v.rollEvent.details,v.check)||
  !eq(v.check,{dice:[v.check.roll],...C.resolvedCheck(v.check.roll,v.baseModifier+x.result.localSightModifier,v.dc,false)})||
  v.dc!==a.dc||a.gmRuling!==undefined)throw Error('Original luminous terrain reading proof differs');
}
function commitLight(s,source,scene=null){
 if(s.world.minutes!==source.finished||s.world.location!==source.location)throw Error('Actual completed local luminous interval required');
 if(scene)source={...source,scene};
 (s.table.candidateMetabolicWork||=[]).push({source,seal:hash(source)});
 C.event(s,'world','The bounded bodily glow ends after the paid local interval.',{origin:LIGHT,visibleSignature:source.result.visibleSignature,elapsedMinutes:source.finished-source.started,noAutomaticDetection:true});
 return { ...source.result,elapsedMinutes:source.finished-source.started,metabolic:read(s)};
}
function light(s,{witnessIndex,...extra}={}){
 if(Object.keys(extra).length)throw Error('Light requires only the original witnessed interval');
 return C.atomic(s,t=>{
  const source=prepareLight(t,witnessIndex);
  E.advance(t,source.finished-source.started);W.finalizeTime(t,source.started);U.sync(t,{source:'legacy'});
  return commitLight(t,source);
 });
}
function scaleWitness(w,id,minute,location){
 const d=w?.details;
 if(w?.type!=='story'||typeof w.text!=='string'||w.text.trim().length<25||w.day!==E.day({world:{minutes:minute}})||w.time!==E.clock({world:{minutes:minute}})||
 d?.origin!==SCALE||d.actorId!==id||d.location!==location||typeof d.contactId!=='string'||!/^scale_[a-z0-9_-]{1,70}$/.test(d.contactId))
 throw Error('Actual fresh local membrane contact witness required');
 return d;
}
function scaleSink(sinks,d,location){
 const prior=sinks.get(d.sinkId);
 if(prior&&(prior.location!==location||prior.capacity!==d.measuredExternalSinkCapacity?.value))throw Error('Original external sink capacity or location differs');
 return prior??{used:0n};
}
function scaleCalendarCredit(minute,before,max){
 if(!Number.isSafeInteger(max)||max<before||max>100000)throw Error('Original membrane body capacity required');
 return Math.floor(minute/1440)===Math.floor((minute+Scale.MINUTES)/1440)?0:Math.min(5,max-before+Scale.STAMINA);
}
function scale(s,{witnessIndex,...extra}={}){
 if(Object.keys(extra).length||!Number.isInteger(witnessIndex))throw Error('Original witnessed membrane contact required');
 return C.atomic(s,t=>{
  const r=replay(t),p=t.player,c=t.table.combatants?.player,started=t.world.minutes,location=t.world.location;
  if(!r.a.scale||r.rows.length>=4096||t.battle||t.encounter||!c||c.status!=='ok'||c.stamina!==p.stamina||
   c.maxStamina!==p.maxStamina||c.stamina<Scale.STAMINA||c.wounds.some(n=>n>0)||c.conditions?.length||p.conditions?.length||
   p.meridian.stage||p.arcane.coreIgnited||p.arcane.circles||p.soul.phase||p.body.cycles.length||p.rift.step||
   p.humanEvolution?.stage||p.humanEvolution?.traits?.length||p.origin?.stableTraits?.length||p.origin?.phase)
   throw Error('Actual isolated compatible fit membrane anatomy required');
  const w=structuredClone(t.log[witnessIndex]),d=scaleWitness(w,r.a.id,started,location);
  if(r.ids.has(d.contactId))throw Error('Original membrane contact already resolved');
  const sink=scaleSink(r.scaleSinks,d,location),result=Scale.solve(d,r.b.headroom,sink.used),staminaBefore=p.stamina,maxStamina=p.maxStamina,calendarStaminaCredit=scaleCalendarCredit(started,staminaBefore,maxStamina);
  p.stamina-=Scale.STAMINA;c.stamina=p.stamina;
  E.advance(t,Scale.MINUTES);W.finalizeTime(t,started);U.sync(t,{source:'legacy'});
  if(t.world.location!==location||t.world.minutes!==started+Scale.MINUTES||p.stamina!==staminaBefore-Scale.STAMINA+calendarStaminaCredit||c.status!=='ok'||c.wounds.some(n=>n>0))throw Error('Actual supported complete local membrane interval differs');
  const source={origin:SCALE,actorId:r.a.id,location,started,finished:t.world.minutes,witness:w,witnessHash:hash(w),heatBefore:String(r.heat),staminaBefore,maxStamina,calendarStaminaCredit,staminaAfter:p.stamina,result};
  (t.table.candidateMetabolicWork||=[]).push({source,seal:hash(source)});
  C.event(t,'world','The local membrane returns to its resting structure after supported heat transfer.',{origin:SCALE,contactId:d.contactId,transferredToExternalSink:result.transferredToExternalSink,noPassiveProtection:true});
  return {...result,metabolic:read(t)};
 });
}
function twinBudget(s,start,end,spent,heat){
 return {...Twin.budget(s.table.candidateMeals||[],start,spent,end),headroom:HEAT_LIMIT>heat?HEAT_LIMIT-heat:0n};
}
function twinWitness(w,id,minute,location){
 const d=w?.details;
 if(w?.type!=='story'||typeof w.text!=='string'||w.text.trim().length<25||w.day!==E.day({world:{minutes:minute}})||w.time!==E.clock({world:{minutes:minute}})||
  d?.origin!==TWIN||d.actorId!==id||d.location!==location||typeof d.intervalId!=='string'||!/^organ_[a-z0-9_-]{1,70}$/.test(d.intervalId))
  throw Error('Actual fresh local coupled organ observation required');
 return d;
}
function twinCredit(minute,before,max){
 if(!Number.isSafeInteger(max)||max<before||max>100000)throw Error('Original organ body capacity required');
 return Math.floor(minute/1440)===Math.floor((minute+Twin.MINUTES)/1440)?0:Math.min(5,max-before+1);
}
function coupled(s,{witnessIndex,...extra}={}){
 if(Object.keys(extra).length||!Number.isInteger(witnessIndex))throw Error('Original witnessed coupled organ interval required');
 return C.atomic(s,t=>{
  const r=replay(t),p=t.player,c=t.table.combatants?.player,started=t.world.minutes,location=t.world.location;
  if(!r.a.twin||r.rows.length>=4096||t.battle||t.encounter||!c||c.status!=='ok'||c.stamina!==p.stamina||c.maxStamina!==p.maxStamina||
   c.stamina<1||c.wounds.some(n=>n>0)||c.conditions?.length||p.conditions?.length||p.meridian.stage||p.arcane.coreIgnited||p.arcane.circles||
   p.soul.phase||p.body.cycles.length||p.rift.step||p.humanEvolution?.stage||p.humanEvolution?.traits?.length||p.origin?.stableTraits?.length||p.origin?.phase)
   throw Error('Actual isolated compatible co-expressed organ pair required');
  const w=structuredClone(t.log[witnessIndex]),d=twinWitness(w,r.a.id,started,location);
  if(r.ids.has(d.intervalId))throw Error('Original coupled interval already resolved');
  const b=twinBudget(t,started,started+Twin.MINUTES,r.spent,r.heat),result=Twin.solve(b,d);
  const staminaBefore=p.stamina,maxStamina=p.maxStamina,calendarStaminaCredit=twinCredit(started,staminaBefore,maxStamina);
  p.stamina--;c.stamina=p.stamina;
  E.advance(t,Twin.MINUTES);W.finalizeTime(t,started);U.sync(t,{source:'legacy'});
  if(t.world.location!==location||t.world.minutes!==started+Twin.MINUTES||p.stamina!==staminaBefore-1+calendarStaminaCredit||
   t.table.combatants.player.status!=='ok'||t.table.combatants.player.wounds.some(n=>n>0))throw Error('Actual completed supported organ interval differs');
  const source={origin:TWIN,actorId:r.a.id,location,started,finished:t.world.minutes,witness:w,witnessHash:hash(w),mealSeal:b.mealSeal,heatBefore:String(r.heat),staminaBefore,maxStamina,calendarStaminaCredit,staminaAfter:p.stamina,result};
  (t.table.candidateMetabolicWork||=[]).push({source,seal:hash(source)});
  C.event(t,'world','The supported local coupled organ signal ceases.',{origin:TWIN,measuredLocalSignalDistinguished:result.measuredLocalSignalDistinguished,noHiddenTargetDetection:true});
  return {...result,staminaSpent:1,metabolic:read(t)};
 });
}
module.exports=Object.freeze({SOURCE,LIGHT,SCALE,TWIN,ALLOTMENT,HEAT_LIMIT,solve,read,stroke,light,scale,coupled,prepareLight,commitLight,beforeNight,afterNight});
