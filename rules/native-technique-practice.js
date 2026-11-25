'use strict';
// Actual source-owned supernatural expression, not ecological skill or
// a new generic beast cultivation system. Native owners still resolve effects.
const E=require('../engine'),Crypto=require('node:crypto');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const PROTOCOL=1;
function scope(b){
 const a=E.SPECIES[b?.species]?.ability;
 if(!b||typeof b.id!=='string'||typeof b.evolutionStage!=='string'||!a||
  !['mist','light'].includes(a.effect)||a.cost!==5||!b.techniques?.includes(a.name))return null;
 return {beastId:b.id,species:b.species,form:b.evolutionStage,abilityName:a.name,effect:a.effect,baseEnergy:a.cost};
}
function level(ctx){return ctx?.factors?.find(f=>f.axis==='visibility')?.level??null;}
function evidence(history,wanted){
 if(!wanted)return [];
 const out=[];
 for(const row of history||[]){
  const q=row?.source,f=q?.battle,j=f?.tacticalActions;
  if(!j||q.origin!=='candidate-tactical-physical-disengagement-v2')continue;
  if(row.seal!==hash(q))throw Error('Altered historical native technique encounter');
  for(const r of j.rows||[]){
   const source=r.source;
   for(const [a,kind] of [[source?.result?.nativeAbility,'wild'],[source?.result?.partnerResponse?.nativeProtection,'partner']]){
    if(!a||a.beastId!==wanted.beastId||a.abilityName!==wanted.abilityName||a.effect!==wanted.effect)continue;
    const species=kind==='wild'?f.originalSpace?.sourceEvent?.details?.species:a.species,
     form=kind==='wild'?j.initial.collisionEnemyAssessment?.evolutionStage:j.initial.partnerSources?.rows?.find(x=>x.id===a.beastId)?.beast?.evolutionStage;
    if(species!==wanted.species||form!==wanted.form)continue;
    if(r.seal!==hash(source))throw Error('Altered original native technique action');
    const effectLevel=level(a.visibilityContext);
    if(!['minor-obstacle','substantial-obstacle','major-obstacle'].includes(effectLevel))continue;
    out.push({openingSeal:q.openingSeal,actionSeal:r.seal,finishedMinute:q.finished,role:kind,effectLevel,energySpent:a.energySpent,refinement:a.refinement??null});
   }
  }
 }
 return out;
}
function refinement(history,wanted,context){
 // A genuine stronger prior expression supports smaller output, not an
 // arbitrary rank threshold, same-output discount or mandatory session count.
 if(!wanted||level(context)!=='minor-obstacle')return null;
 const proof=evidence(history,wanted).findLast(x=>['substantial-obstacle','major-obstacle'].includes(x.effectLevel)&&x.energySpent===wanted.baseEnergy);
 if(!proof)return null;
 return {version:PROTOCOL,scope:wanted,sourceSeal:proof.actionSeal,sourceOpening:proof.openingSeal,
  effectLevel:'minor-obstacle',energyCost:wanted.baseEnergy-1,originalMechanismOnly:true};
}
function live(s,b,context){
 if(s.battle?.tacticalActions?.initial?.nativePracticeProtocol!==PROTOCOL)return null;
 return refinement(s.table?.tacticalEncounterHistory||[],scope(b),context);
}
function assertLive(s,b,context,claimed){
 const actual=live(s,b,context);
 if(!eq(actual,claimed??null))throw Error('Altered individual native refinement source');
 return actual;
}
function archived(initial,history,beast,context,claimed){
 if(initial.nativePracticeProtocol!==undefined&&initial.nativePracticeProtocol!==PROTOCOL)throw Error('Unverified native technique practice protocol');
 const actual=initial.nativePracticeProtocol===PROTOCOL?refinement(history,scope(beast),context):null;
 if(!eq(actual,claimed??null))throw Error('Unverified archived individual native refinement source');
 return actual?.energyCost??scope(beast)?.baseEnergy??5;
}
function relevant(initial){
 return !!initial?.collisionEnemyAssessment?.nativeTechnique||!!initial?.partnerSources?.rows?.some(x=>scope(x.beast));
}
function historical(s,{beastId}={}){
 if(s.mechanicsVersion!==2||typeof beastId!=='string'||!s.beasts?.[beastId])throw Error('Actual individual native technique history required');
 require('./tactical-actions').clockCarry(s);
 const b=s.beasts[beastId],current=scope(b),scopes=[];
 for(const row of s.table.tacticalEncounterHistory||[]){
  const f=row.source?.battle,j=f?.tacticalActions;
  if(!j)continue;
  const candidates=[...(f.beastId===beastId&&j.initial.collisionEnemyAssessment?
   [{id:beastId,species:j.initial.collisionEnemyAssessment.species,evolutionStage:j.initial.collisionEnemyAssessment.evolutionStage,
     techniques:[E.SPECIES[j.initial.collisionEnemyAssessment.species]?.ability?.name]}]:[]),
   ...(j.initial.partnerSources?.rows?.filter(x=>x.id===beastId).map(x=>x.beast)||[])];
  for(const a of candidates){const x=scope(a);if(x&&!scopes.some(y=>eq(x,y)))scopes.push(x);}
 }
 const methods=scopes.map(x=>{
  const proofs=evidence(s.table.tacticalEncounterHistory||[],x);
  const varied=new Set(proofs.map(p=>p.effectLevel)).size>1,uses=new Set(proofs.map(p=>p.openingSeal)).size,
   adapted=proofs.some(p=>p.refinement!==null),degree=adapted&&varied?4:uses>1?3:proofs.length?2:0;
  return {scope:x,degree,masteryName:require('./scoped-capability-mastery').DEGREES[degree],evidence:proofs,
   currentFormMatches:eq(x,current),currentAbilityRequiresLiveOwner:true,grade:null,rarity:null,prestige:null};
 }).filter(x=>x.degree>0);
 return {beastId,methods,privateToGM:true,noAutomaticAbilityOrMasteryTransfer:true};
}
module.exports=Object.freeze({PROTOCOL,scope,level,evidence,refinement,live,assertLive,archived,relevant,historical});
