'use strict';
// An actual same-day personal clinical observation, not a granted organ,
// mutation, healing, compatible donor, inherited power or successful rite.
const E=require('../engine'),Core=require('./core'),Places=require('../world/lived-places'),
 People=require('../world/emergent-people'),Presence=require('../world/person-presence'),Realm=require('../world/simulation'),
 Tissue=require('./independent-arcane-tissue-source');
const ORIGIN='source-owned-independent-living-lattice-opportunity-v1',WITNESS='witnessed-independent-tissue-compatibility-and-overload-v1',
 hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const end=q=>q.completedMinute??q.endMinute??((q.startMinute??q.minute)+q.actualMinutes);
// Conservative until actual evolved anatomy has its own historical owner.
// Later transformations do not invalidate a correctly earned earlier receipt.
function founderSupportedAt(p,minute){
 const prior=r=>int(end(r.source),0,minute);
 return !(p.originalHumanEvolution?.rows||[]).some(r=>prior(r)&&(r.source.check?.success||r.source.kind==='recognition'&&r.source.accepted))&&
 !(p.originalOriginIntegrations?.rows||[]).some(r=>prior(r)&&r.source.step===8&&r.source.check?.success)&&
 !(p.originalBodyLivingPhysiques?.sessions||[]).some(r=>prior(r)&&r.source.kind==='form'&&r.source.check?.success&&r.source.cycle===7);
}
function source(s,p,w,minute,site){
 const d=w?.details,day=Math.floor(minute/1440);
 if(w?.type!=='story'||!prose(w.text)||d?.origin!==WITNESS||d.actorId!==p.actorId||
  d.location!==site||w.day!==day+1||w.time!==E.clock({world:{minutes:minute}})||
  !int(minute%1440,480,599)||!int(d.consentThroughMinute,day*1440+690,(day+1)*1440-1)||
  d.voluntaryPersonalExamination!==true||d.selfOnly!==true||d.personalManaOnly!==true||
  !prose(d.actualClinicalCountertest)||!prose(d.actualSafeDisconnection)||!founderSupportedAt(p,minute))return null;
 const siteProof=Places.originalSiteProof(s,site),region=Places.verifiedSiteRegion(site,siteProof);
 if(!region||siteProof&&siteProof.founding.worldMinute>minute)return null;
 const anatomy=Tissue.proof(s,p,d,minute);
 return {origin:ORIGIN,actorId:p.actorId,identityOriginHash:p.originHash,site,region,siteProof,day,
  observedMinute:minute,consentThroughMinute:d.consentThroughMinute,anatomySource:structuredClone(d.anatomySource),anatomy,
  witness:structuredClone(w),witnessHash:hash(w),noNewOrganTraitHealingOrConduit:true};
}
function verify(s,p){
 const rows=p?.originalArcaneTissueOpportunities;
 if(rows===undefined)return true;
 if(!Array.isArray(rows)||rows.length>480)return false;
 try{
  let previous=-1;
  for(const row of rows){const q=row.source;
   if(!q||row.seal!==hash(q)||!int(q.observedMinute,previous+1,s.world.minutes)||
    q.day<=Math.floor(previous/1440)||!eq(source(s,p,q.witness,q.observedMinute,q.site),q))return false;
   previous=q.observedMinute;
  }
  return true;
 }catch{return false;}
}
function at(s,p,q){
 if(!verify(s,p)||q.minute!==q.day*1440+600||!founderSupportedAt(p,q.minute))return null;
 const row=p.originalArcaneTissueOpportunities?.find(r=>r.source.day===q.day),x=row?.source;
 if(!x&&s.table?.realm?.arcanePersonalClinicalResearch?.length)return require('../world/arcane-personal-clinical-research').at(s,p,q);
 if(!x||x.site!==q.site||x.region!==q.offscreenOpportunity?.sourceRegionId||
  x.observedMinute>=q.minute||x.consentThroughMinute<q.minute+90)return null;
 try{
  const current=Tissue.anatomy(s,p,x.anatomySource,q.minute);
  if(!eq(current,x.anatomy))return null;
  return {opportunitySeal:row.seal,site:x.site,region:x.region,observedMinute:x.observedMinute,
   consentThroughMinute:x.consentThroughMinute,anatomySource:structuredClone(x.anatomySource),anatomy:current,noNewOrganTraitHealingOrConduit:true};
 }catch{return null;}
}
function record(s,{actorId,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||typeof actorId!=='string'||
 !/^emergent:person_[0-9]+$/.test(actorId)||!int(witnessIndex,0,s.log.length-1))throw Error('Actual voluntary independent tissue examination witness required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],minute=s.world.minutes,site=s.world.location,
  day=Math.floor(minute/1440),present=p&&Presence.resolve(w,actorId,site,day,minute%1440),
  body=s.table?.combatants?.['npc_'+p?.id];
 if(!p||!People.verify(w,p)||p.status!=='active'||!present?.presence||body?.status!=='ok'||
  body.wounds.some(x=>x!==0)||!p.originalArcaneMatrix?.completed||!verify(s,p))throw Error('Actual present healthy independent practitioner required');
 const q=source(s,p,s.log[witnessIndex],minute,site);
 if(!q||p.originalArcaneTissueOpportunities?.some(r=>r.source.day===day)||
 (p.originalArcaneTissueOpportunities?.length??0)>=480)throw Error('Fresh voluntary personal tissue compatibility and safe overload evidence required');
 const row={source:q,seal:hash(q)};(p.originalArcaneTissueOpportunities||=[]).push(row);
 return {privateToGM:true,opportunitySeal:row.seal,day,site,tissueKey:q.anatomy.tissueKey,noFormationOrDecisionOrHealing:true};
}
module.exports={ORIGIN,WITNESS,source,verify,at,founderSupportedAt,record:(s,p)=>Core.atomic(s,t=>record(t,p))};
