'use strict';
// Candidate Stage IV source validation. The original disciplines.seaWork
// still owns the real check, harm, costs, world time and structural formation.
const C=require('./core'),R=require('./capability-response'),Law=require('./meridian-shared-original-sea'),
 Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const ORIGIN='candidate-original-dantian-sea-formation-v2';
function root(s){
 const m=s.player.meridian,p=s.table.powerPhysiology.meridian;
 return hash({gates:m.gates,records:p.gateRecords,transitions:p.transitions,
  foundationQuality:p.foundationQuality,rites:p.candidateRites.map(x=>x.seal),
  first:p.candidateFirstGate.map(x=>x.seal),
  lower:p.candidateLowerGates,band:p.candidateBandGates});
}
function response(previous,check,score){
 if(!integer(previous,0,4999)||!integer(check?.progress,0,3)||
  check.success!==(check.progress>0))throw Error('Original Dantian preparation and check required');
 const earned=Law.progress(check.degree,check.progress),left=5000-previous;
 const correction=!check.success?0:Math.min(left,Math.max(earned*1000,
  earned*1000+R.correction(left,score,[0,600,850,1000][check.progress],1000,1000)));
 return {previous,next:previous+correction,correction,complete:previous+correction===5000,
  originalEarned:earned,unit:'milli-preparation-point'};
}
// Original Stage III flow has a minimum of two; apply that same lower
// limit to candidate Stage IV so severe flaws cannot create negative flow.
function profile(gates,s=null){
 const x=Law.qualities(gates),p=require('./build').meridianProfile(4,{
  meridians:12,gatesP:x.perfect,gatesS:x.sound,gatesF:x.flawed,seaRings:1});
 return Law.containmentFor(s,'player',{...p,flow:Math.max(2,p.flow)});
}
function seal(source){return {source,seal:hash(source)};}
function verifyPressure(x,loss){
 if(!loss){if(x.pressure!==null)throw Error('No original Dantian pressure injury without severe failure');return;}
 const p=x.pressure,b=p?.bodyBefore;
 if(!b||b.status!=='ok'||b.ward||!Array.isArray(b.wounds)||b.wounds.length!==3||
  !Array.isArray(b.boxes)||b.boxes.length!==3||b.wounds.some((n,i)=>!integer(n,0,b.boxes[i]))||
  b.boxes.some(n=>!integer(n,1,1000))||b.stamina!==x.staminaAfter||
  p.rngBefore!==x.rngAfterCheck)
  throw Error('Original Dantian pressure injury requires the actual canonical body and original check sequence');
 // Scratch replay of the same original wound owner; never draws on the
 // actor's current RNG, repairs the current body or rolls a second action.
 const copy=structuredClone(b),scratch={mechanicsVersion:2,world:{minutes:x.started},
  rngState:p.rngBefore,log:[]},harm=require('./combat').harm(scratch,copy,2);
 if(!eq(harm,p.harm)||!eq(copy,p.bodyAfter)||scratch.rngState!==p.rngAfter)
  throw Error('Original Dantian pressure injury differs from canonical harm replay');
}
// D14 candidate structural envelope, separate from the currently supported
// first-Gate operational profile. Never infer measured load, movement or
// combat impact from it. Earlier actual quality deficits are retained.
function structuralReference(foundation,awakening,gates,sea){
 const prior=require('./meridian-early-capability').relative(foundation,awakening,null),
  keys=Object.keys(prior),rows=[
   [4000,1875,2500,650,5000,3000,1800,1300,1500,850],
   [12000,3125,5000,500,20000,5000,2500,1600,2000,750],
   [50000,6250,13750,325,100000,10000,4000,2200,3000,600],
   [200000,13750,37500,175,600000,20000,7000,3500,5000,450],
   [1000000,43750,175000,90,5000000,50000,12000,6000,9000,300]];
 Law.qualities(gates);
 const quality={Perfect:1000,Sound:850,Flawed:400},bands=[];
 for(let i=0;i<3;i++)bands.push(Math.floor(gates.slice(i*36,i*36+36).reduce((n,g)=>n+quality[g.quality],0)/36));
 // Conservative proposed Sea-quality interpolation. Max original purity
 // is six, density seven, and unflawed throughflow ten. Formation
 // stability is the saved formation value, not current reserve or fatigue.
 const seaQuality=Math.min(1000,Math.floor(sea.purity*1000/6),Math.floor(sea.density*1000/7),
  Math.floor(sea.profile.flow*1000/10),sea.formationStability*10);
 const fractions=[...bands,seaQuality],relativePermille=Object.fromEntries(keys.map((k,i)=>[
  k,prior[k]+fractions.reduce((n,q,j)=>n+Math.trunc((rows[j+1][i]-rows[j][i])*q/1000),0)]));
 return {source:'D14 candidate relative structural calibration',relativePermille,
  bandQualityPermille:bands,seaQualityPermille:seaQuality,
  modelledOnly:true,noMeasuredAbsoluteOrOperationalOutput:true};
}
function verify(s,{gates,gateFinishedMinute=-1}={}){
 if(s.mechanicsVersion!==2)throw Error('Isolated candidate Sea source required');
 const m=s.player.meridian,record=s.table?.meridianSeaFormation,
  rows=record?.candidateAttempts||[];
 if(!Array.isArray(rows)||rows.length>500||(!record&&m.stage>=4)||
  (record&&(!Array.isArray(record.attempts)||rows.length!==record.attempts.length)))
  throw Error('Original candidate Dantian attempt history required');
 if(!record)return null;
 if(gates?.length!==108)throw Error('Original full Gate anatomy required before Sea work');
 const quality=Law.qualities(gates),gateRoot=root(s),score=R.profile(s,'fineGate').score;
 let previous=0,last=gateFinishedMinute,formed=null;
 for(let i=0;i<rows.length;i++){
  const row=rows[i],x=row?.source,result=record.attempts[i];
  if(formed||!x||row.seal!==hash(x)||x.origin!==ORIGIN||
   x.gateRoot!==gateRoot||x.actorId!==s.player.capabilityProfile.grouped.source.actorId||
   !Law.METHODS.includes(x.method)||!integer(x.started,0,s.world.minutes)||
   x.started<last||!integer(x.minutes,15,480)||x.finished!==x.started+x.minutes||
   x.finished>s.world.minutes||!integer(x.stabilityBefore,1,100)||
   !integer(x.wis,1,30)||!integer(x.rank,0,5)||
   !integer(x.rngBefore,1,0xffffffff)||!integer(x.qiBefore,8,Number.MAX_SAFE_INTEGER)||
   !integer(x.staminaBefore,1,Number.MAX_SAFE_INTEGER)||
   x.qiAfter!==x.qiBefore-x.plan?.qiSpent||x.staminaAfter!==x.staminaBefore-Math.ceil(x.minutes/120)||
   x.staminaAfter<0||x.score!==score||!eq(x.result,result)||
   x.result.minute!==x.started||x.result.method!==x.method||
   typeof x.result.source!=='string'||x.result.source.length<16)
   throw Error('Unverified original Dantian Sea attempt source or expenditure');
  const plan=Law.working({...quality,foundationQuality:s.table.powerPhysiology.meridian.foundationQuality,
   stability:x.stabilityBefore,minutes:x.minutes},s,'player');
  if(x.qiBefore<plan.qiSpent)throw Error('Actual original Dantian Qi expenditure insufficient');
  let bonus=0;
  if(x.theory!==null){
   const theory=x.theory,records=s.table?.npcConversations?.records||[];
   if(theory.kind!=='witnessed-relevant-theory'||theory.bonus!==1||
    !records.some(y=>y.npcId===theory.sourceId&&y.eventHash===theory.witnessHash&&
     y.worldMinute<=x.started&&y.source===theory.source))
    throw Error('Original historical Dantian theory source required');
   bonus=1;
  }
  const rng={rngState:x.rngBefore},die=C.die(rng),mod=Math.floor((x.wis-10)/2)+2*x.rank+
   plan.foundationBonus+plan.gateBonus+bonus,
   check={dice:[die],...C.resolvedCheck(die,mod,plan.actualDC)};
  const delta=response(previous,check,score),loss=check.degree==='severe failure'?4:0,
   stability=Math.max(1,x.stabilityBefore-loss);
  if(!eq(check,x.check)||rng.rngState!==x.rngAfterCheck||!eq(plan,x.plan)||
   !eq(delta,x.response)||x.stabilityAfter!==stability||
   x.pressureInjurySteps!==(loss?2:0)||result.roll!==die||
   result.degree!==check.degree||result.earned!==delta.correction/1000||
   result.progress!==delta.next/1000||result.formed!==delta.complete)
   throw Error('Original Dantian Sea check, correction or pressure consequence differs');
  verifyPressure(x,loss);
  if(delta.complete){
   const f=Law.formation({...quality,stability});
   if(!eq(x.formedSea,{rings:1,density:f.density,purity:f.purity,stability,
      source:'Self-directed formation from 108 saved Gates, three witnessed transitions and an original Dantian check',
      formedAtMinute:x.started})||!eq(x.formedProfile,profile(gates,s)))
    throw Error('Dantian Sea geometry, quality or capacity differs from original formation');
   formed=row;
  }else if(x.formedSea!==null||x.formedProfile!==null)
   throw Error('Unfinished Dantian preparation cannot create Sea anatomy');
  previous=delta.next;last=x.finished;
 }
 if(record.points!==previous/1000||
  record.formedAtMinute!==(formed?formed.source.started:null)||
  (m.stage>=4)!==!!formed)
  throw Error('Current original Dantian Sea ledger differs from recorded preparation');
 if(!formed){
  if(m.dantianSea)throw Error('No completed original Sea formation exists');
  return null;
 }
 const x=formed.source,p=x.formedProfile;
 if(!eq(m.dantianSea,x.formedSea)||m.dantianDensity!==x.formedSea.density||
  (m.stage===4&&(m.stableQiLimit!==p.qi||m.flow!==p.flow||m.recoveryRate!==p.recovery))||
  s.player.maxQi<p.qi)
  throw Error('Current Dantian Sea anatomy or energetic capacity differs from verified original formation');
 return {sourceSeal:formed.seal,gateRoot,completedMinute:x.finished,
  rings:1,density:x.formedSea.density,purity:x.formedSea.purity,
  formationStability:x.formedSea.stability,profile:p,
  noFreeTechniqueOrEvolution:true,independentOfCurrentQi:true};
}
module.exports=Object.freeze({ORIGIN,root,response,profile,seal,verify,verifyPressure,structuralReference});
