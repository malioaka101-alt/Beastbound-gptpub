'use strict';
// A real existing local network and bounded isolated interface reference.
// No ownership, automatic operation, external reserve or assumed live survey.
const E=require('../engine'),Core=require('../rules/core'),Places=require('./lived-places'),People=require('./emergent-people'),Presence=require('./person-presence'),Realm=require('./simulation'),Arcane=require('../rules/arcane-higher-circles');
const ORIGIN='original-bounded-network-research-reference-v1',WITNESS='witnessed-bounded-network-research-reference-v1',CLOSE='witnessed-bounded-network-research-withdrawal-v1',
 hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const ledger=s=>s.table?.realm?.arcaneNetworkResearchReferences;
function source(s,p,w,minute,site){
 const d=w?.details,day=Math.floor(minute/1440);
 if(w?.type!=='story'||!prose(w.text)||d?.origin!==WITNESS||d.actorId!==p.actorId||d.location!==site||
  w.day!==day+1||w.time!==E.clock({world:{minutes:minute}})||
  !int(d.firstDay,day+1,day+30)||!int(d.lastDay,d.firstDay,d.firstDay+29)||
  d.actualInstalledBoundedNetworkReference!==true||d.voluntaryPersonalObservation!==true||d.voluntaryStandingObservationConsent!==true||
  d.explicitLocalSitePermission!==true||d.exclusiveMorningSlot!==true||d.isolatedFromOthers!==true||d.noAutomaticNetworkControlOrEnergyDraw!==true||d.personalManaOnly!==true||
  !['actualPhysicalReference','actualCollapseBoundary','actualSafeWithdrawal','actualObservationLimits','actualAuthorityAndVoluntaryAccess'].every(k=>prose(d[k])))return null;
 const siteProof=Places.originalSiteProof(s,site),region=Places.verifiedSiteRegion(site,siteProof);
 if(!region||siteProof&&siteProof.founding.worldMinute>minute)return null;
 const network=Arcane.networkProof(s,d,minute,site);
 return {origin:ORIGIN,actorId:p.actorId,identityOriginHash:p.originHash,site,region,siteProof,registeredMinute:minute,
  firstDay:d.firstDay,lastDay:d.lastDay,network,
  witness:structuredClone(w),witnessHash:hash(w),noNetworkOwnershipOrExternalDraw:true};
}
function closure(r,w,minute){
 const d=w?.details,day=Math.floor(minute/1440);
 if(w?.type!=='story'||!prose(w.text)||d?.origin!==CLOSE||d.referenceSeal!==r.seal||d.actorId!==r.source.actorId||
  d.location!==r.source.site||d.actualConsentWithdrawalOrSiteClosure!==true||!prose(d.actualWithdrawalBasis)||
  w.day!==day+1||w.time!==E.clock({world:{minutes:minute}}))return null;
 return {referenceSeal:r.seal,recordedMinute:minute,effectiveMinute:minute,witness:structuredClone(w),witnessHash:hash(w)};
}
function verify(s){
 const rows=ledger(s);if(rows===undefined)return true;
 if(!Array.isArray(rows)||rows.length>240)return false;
 try{
  let last=-1;const seen=[];
  for(const r of rows){const x=r.source,p=s.table.realm.emergentPeople?.people?.[x?.actorId?.slice(9)];
   if(!p||!People.verify(s.table.realm,p)||r.seal!==hash(x)||!int(x.registeredMinute,last,s.world.minutes)||
    !eq(source(s,p,x.witness,x.registeredMinute,x.site),x)||
    seen.some(y=>(y.actorId===x.actorId||y.site===x.site)&&y.firstDay<=x.lastDay&&x.firstDay<=y.lastDay))return false;
   if(r.closure&&(!int(r.closure.source?.recordedMinute,x.registeredMinute,s.world.minutes)||r.closure.seal!==hash(r.closure.source)||
    !eq(closure(r,r.closure.source.witness,r.closure.source.recordedMinute),r.closure.source)))return false;
   seen.push(x);last=x.registeredMinute;
  }
  return true;
 }catch{return false;}
}
function record(s,{actorId,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||!int(witnessIndex,0,s.log.length-1)||!verify(s))throw Error('Actual voluntary personal network reference required');
 const w=Realm.peek(s),p=w.emergentPeople?.people?.[actorId.slice(9)],minute=s.world.minutes,site=s.world.location,
  present=p&&Presence.resolve(w,actorId,site,Math.floor(minute/1440),minute%1440),body=s.table?.combatants?.['npc_'+p?.id];
 if(!p||!People.verify(w,p)||p.status!=='active'||!present?.presence||body?.status!=='ok'||body.wounds.some(x=>x!==0)||!p.originalArcaneMatrix?.completed)throw Error('Actual healthy present independent practitioner required');
 const x=source(s,p,s.log[witnessIndex],minute,site);
 if(!x||(ledger(s)?.length??0)>=240||ledger(s)?.some(r=>(r.source.actorId===x.actorId||r.source.site===x.site)&&r.source.firstDay<=x.lastDay&&x.firstDay<=r.source.lastDay))throw Error('Actual bounded voluntary network research window required');
 const r={source:x,seal:hash(x)};(w.arcaneNetworkResearchReferences||=[]).push(r);
 return {privateToGM:true,referenceSeal:r.seal,firstDay:x.firstDay,lastDay:x.lastDay,noProgressOrNetworkControlGranted:true};
}
function withdraw(s,{referenceSeal,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||!int(witnessIndex,0,s.log.length-1)||!verify(s))throw Error('Actual personal consent withdrawal required');
 const r=ledger(s)?.find(x=>x.seal===referenceSeal);
 if(!r||r.closure||s.world.location!==r.source.site)throw Error('Actual open local network reference required');
 const x=closure(r,s.log[witnessIndex],s.world.minutes);if(!x)throw Error('Actual voluntary withdrawal or site closure required');
 r.closure={source:x,seal:hash(x)};return {privateToGM:true,withdrawn:true,referenceSeal};
}
function at(s,p,q){
 if(!ledger(s)?.length||!verify(s)||q.minute!==q.day*1440+600||s.world.minutes<(q.day+1)*1440)return null;
 const e=q.offscreenOpportunity;
 if(e?.actorId!==p.actorId||e.privatePhysicalSite!==q.site||e.dailyProof?.action!=='practice'||e.dailyProof?.focus!=='arcane')return null;
 const r=ledger(s).find(r=>{const x=r.source;return x.actorId===p.actorId&&x.identityOriginHash===p.originHash&&x.site===q.site&&x.region===e.sourceRegionId&&
  q.day>=x.firstDay&&q.day<=x.lastDay&&x.registeredMinute<q.minute&&(!r.closure||r.closure.source.effectiveMinute>=q.minute+90);});
 if(!r)return null;
 try{
  const x=r.source,current=Arcane.networkProof(s,x.witness.details,q.minute,q.site);
  if(!eq(current,x.network))return null;
  const proof={referenceSeal:r.seal,actorId:p.actorId,day:q.day,site:q.site,region:x.region,network:current,
   originalShiftHash:e.originalShiftHash,independentDailySourceHash:e.independentDailySourceHash};
  return {opportunitySeal:hash(proof),site:q.site,region:x.region,observedMinute:x.registeredMinute,permissionThroughMinute:q.minute+90,
   network:current,networkReference:proof,noNewDailyNetworkSurvey:true,noNetworkOwnershipOrExternalDraw:true};
 }catch{return null;}
}
module.exports={ORIGIN,WITNESS,CLOSE,verify,at,record:(s,p)=>Core.atomic(s,t=>record(t,p)),withdraw:(s,p)=>Core.atomic(s,t=>withdraw(t,p))};
