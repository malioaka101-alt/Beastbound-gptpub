'use strict';
// GM discretion never substitutes for a source-owned action, actual costs,
// consent, original task scale or an authentic die. This is a PRE-ROLL,
// witnessed narrative adjudication, not a caller-set "I want DC 2" shortcut.
const Crypto=require('node:crypto');
const Difficulty=require('./dynamic-difficulty');
const Places=require('../world/lived-places');
const sha=x=>Crypto.createHash('sha256').update(x).digest('hex');
const ALLOWED=new Set(['adjust','routine','impossible']);
function sourceText(s,source){
 switch(source){
  case 'scene':return s.chatRuntime?.scene||'';
  case 'place':return Places.location(s,s.world?.location)?.description||'';
  case 'weather':return s.world?.weather||'';
  default:throw Error('GM context must cite a saved scene, established place, weather or witnessed local event');
 }
}
// The v2 GM sends a pre-roll grounded assessment, not the final DC.
// Keep the original scene/place/weather quote contract, now for several
// independent aspects of the actual task and a much wider difficulty range.
function contextualWitness(s,input){
 const D=require('./situational-difficulty');
 if(s.mechanicsVersion!==2||!input||Object.keys(input).sort().join('|')!=='factors|kind|observation|version'||
  input.kind!=='adjust'||input.version!==2||!Array.isArray(input.factors)||!input.factors.length)
  throw Error('Original versioned GM contextual assessment required');
 const factors=input.factors.map(x=>{
  if(!x||typeof x!=='object'||Array.isArray(x)||
   typeof x.quote!=='string'||x.quote.trim().length<14||x.quote.length>200)
   throw Error('Each GM contextual factor needs an original actual observation');
  if(x.source==='observed-story'){
   if(Object.keys(x).sort().join('|')!=='axis|eventIndex|level|quote|reason|source'||
    !Number.isInteger(x.eventIndex)||x.eventIndex<0)
    throw Error('A GM-observed fact must refer to its exact existing local story event');
   const e=s.log?.[x.eventIndex];
   if(!e||e.type!=='story'||e.day!==Math.floor(s.world.minutes/1440)+1||
    e.time!==require('../engine').clock(s)||e.details?.location!==s.world.location||
    typeof e.text!=='string'||e.text.length>20000||
    !e.text.includes(x.quote.trim()))
    throw Error('The quoted GM observation must actually exist here, now, in the original event log');
   const {eventIndex,...factor}=x;
   return {...factor,eventIndex,sourceText:e.text,sourceHash:sha(e.text),
    sourceEvent:structuredClone(e),sourceEventHash:sha(JSON.stringify(e)),
    quote:x.quote.trim()};
  }
  if(Object.keys(x).sort().join('|')!=='axis|level|quote|reason|source'||
   !['scene','place','weather'].includes(x.source))
   throw Error('Every ordinary GM context needs an original scene, place or weather source');
  const original=sourceText(s,x.source);
  if(!original||original.length>20000||!original.includes(x.quote.trim()))
   throw Error('GM context must quote an established scene, place or actual weather');
  return {...x,quote:x.quote.trim(),sourceText:original,sourceHash:sha(original)};
 });
 const context={version:2,observation:input.observation,factors:factors.map(({axis,level,reason})=>({axis,level,reason}))};
 D.validate(context);
 return {kind:'adjust',version:2,context,factors,location:s.world.location,worldMinute:s.world.minutes,
  witnessed:true,preRoll:true,gmAuthority:'scene-context-only'};
}
function verifyContextual(evidence,minute){
 const D=require('./situational-difficulty');
 if(!evidence||evidence.version!==2||evidence.kind!=='adjust'||evidence.worldMinute!==minute||
  typeof evidence.location!=='string'||!evidence.location||evidence.witnessed!==true||evidence.preRoll!==true||
  evidence.gmAuthority!=='scene-context-only'||!Array.isArray(evidence.factors)||!evidence.factors.length)
  throw Error('Unverified original contextual difficulty evidence');
 const context={version:2,observation:evidence.context?.observation,factors:evidence.factors.map(x=>{
  if(!x||Object.keys(x).sort().join('|')!=='axis|level|quote|reason|source|sourceHash|sourceText'||
   !['scene','place','weather','observed-story'].includes(x.source)||
   typeof x.sourceText!=='string'||x.sourceText.length>20000||
   typeof x.quote!=='string'||x.quote.trim().length<14||
   x.quote.length>200||!x.sourceText.includes(x.quote)||
   sha(x.sourceText)!==x.sourceHash||
   (x.source==='observed-story'?(
    Object.keys(x).sort().join('|')!=='axis|eventIndex|level|quote|reason|source|sourceEvent|sourceEventHash|sourceHash|sourceText'||
    !Number.isInteger(x.eventIndex)||x.eventIndex<0||
    x.sourceEvent?.type!=='story'||x.sourceEvent?.text!==x.sourceText||
    x.sourceEvent?.details?.location!==evidence.location||
    x.sourceEvent?.day!==Math.floor(minute/1440)+1||
    x.sourceEventHash!==sha(JSON.stringify(x.sourceEvent))):
    Object.keys(x).sort().join('|')!=='axis|level|quote|reason|source|sourceHash|sourceText'))
  )throw Error('Unverified original contextual difficulty source quote');
  return {axis:x.axis,level:x.level,reason:x.reason};
 })};
 D.validate(context);
 if(JSON.stringify(context)!==JSON.stringify(evidence.context))throw Error('Original contextual difficulty factors changed');
 return context;
}
function fixedProof(evidence,{minute,location,baseDC,dc}){
 const context=verifyContextual(evidence,minute);
 if(evidence.location!==location||require('./situational-difficulty').derive(baseDC,context).dc!==dc)
  throw Error('Unverified original contextual task resistance');
 return true;
}
function verifyPractice(receipt,baseDC){
 const proof=receipt.contextualDifficulty;
 if(proof===undefined)return;
 const {gmContext,originalDifficulty,dc}=proof;
 const context=verifyContextual(gmContext,receipt.started),D=require('./situational-difficulty');
 if(originalDifficulty?.baseDC!==baseDC||!Array.isArray(originalDifficulty.factors)||
  originalDifficulty.factors.some(x=>!['independent-or-brief-route','earned-method-familiarity','real-fatigue'].includes(x.id))||
  new Set(originalDifficulty.factors.map(x=>x.id)).size!==originalDifficulty.factors.length||
  originalDifficulty.factors.find(x=>x.id==='independent-or-brief-route')?.delta!==2)
  throw Error('Unverified original practice difficulty baseline');
 const reconstructed=Difficulty.finish(baseDC,originalDifficulty.factors,{min:5,max:35});
 if(JSON.stringify(reconstructed)!==JSON.stringify(originalDifficulty)||D.derive(originalDifficulty.dc,context).dc!==dc||receipt.check.dc!==dc)
  throw Error('Unverified original contextual practice difficulty');
}
function witness(s,input,{allowNoRoll=false}={}){
 if(input?.version===2)return contextualWitness(s,input);
 if(!input||typeof input!=='object'||Array.isArray(input)||
    Object.keys(input).some(k=>!['kind','adjustment','source','quote','reason'].includes(k))||
    !ALLOWED.has(input.kind)||!['scene','place','weather'].includes(input.source)||
    typeof input.quote!=='string'||input.quote.trim().length<14||input.quote.length>200||
    typeof input.reason!=='string'||input.reason.trim().length<24||input.reason.length>280)
  throw Error('GM contextual ruling needs a real scene quote and specific pre-roll explanation, never a chosen DC or outcome');
 if(input.kind==='adjust'){
  if(!Number.isInteger(input.adjustment)||input.adjustment===0||
     Math.abs(input.adjustment)>4)
   throw Error('GM may change the original owner DC by at most four points, not choose a final DC');
 }else if(!allowNoRoll||input.adjustment!==undefined)
  throw Error('No-roll adjudication is only allowed for actually witnessed mundane checks, with no numeric adjustment');
 const text=sourceText(s,input.source);
 if(!text||!text.toLowerCase().includes(input.quote.trim().toLowerCase()))
  throw Error('GM difficulty evidence must quote the original saved scene, location or weather verbatim');
 const normalizedReason=input.reason.trim().toLowerCase();
 if(/\b(?:guarantee(?:d)?\s+(?:pay|money|reward|rank|growth)|grant\s+(?:talons|loot|skill|power)|override\s+(?:consent|bond)|free\s+(?:rank|ability))\b/i.test(normalizedReason))
  throw Error('GM judgment cannot invent rewards, consent or power progression');
 return {kind:input.kind,adjustment:input.kind==='adjust'?input.adjustment:0,
   source:input.source,quote:input.quote.trim(),reason:input.reason.trim(),
   originalSourceHash:sha(text),location:s.world.location,worldMinute:s.world.minutes,
   witnessed:true,preRoll:true,gmAuthority:'scene-context-only'};
}
function adjust(s,difficulty,gmContext,{owner,min=5,max=35}={}){
 if(gmContext===undefined)return difficulty;
 const evidence=witness(s,gmContext);
 if(evidence.version===2){
  const result=require('./situational-difficulty').derive(difficulty.dc,verifyContextual(evidence,s.world.minutes));
  return {...difficulty,dc:result.dc,netAdjustment:result.dc-difficulty.baseDC,
   originalDifficulty:structuredClone(difficulty),gmContext:evidence,adjudicatedOwner:owner||'source-specific-rule',
   note:'Original owner assessment plus witnessed broad contextual resistance; original prerequisites and costs are unchanged'};
 }
 if(evidence.kind!=='adjust')throw Error('This source owner requires an honest original roll; no automatic rewards or training');
 const factor={id:'gm-witnessed-context',delta:evidence.adjustment,
  evidence:'GM observed '+evidence.source+' "'+evidence.quote+'": '+evidence.reason,
  sourceHash:evidence.originalSourceHash};
 const originalFactors=difficulty.factors||[];
 if(originalFactors.some(x=>x.id==='gm-witnessed-context'))
  throw Error('One GM contextual assessment per original check');
 const result=Difficulty.finish(difficulty.baseDC,[...originalFactors,factor],{min,max});
 return {...difficulty,...result,gmContext:evidence,
  adjudicatedOwner:owner||'source-specific-rule',
  note:'Original owner baseline + actual situation + one GM witnessed pre-roll adjustment; never a chosen final DC'};
}
function noRoll(s,gmContext){
 if(gmContext===undefined)return null;
 const e=witness(s,gmContext,{allowNoRoll:true});
 return e.kind==='adjust'?e:e;
}
module.exports={sourceText,witness,adjust,noRoll,verifyContextual,verifyPractice,fixedProof};
