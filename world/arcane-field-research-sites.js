'use strict';
// A calibrated reference installation, not generic ambient Mana inferred
// from weather, settlement, status, profession or group membership.
// A real source establishes its physical boundary and standing permission
// for ONE named practitioner; later research days can use that reference
// without another public scene. No automatic research result or energy.
const E=require('../engine'),Core=require('../rules/core'),Places=require('./lived-places'),People=require('./emergent-people'),Realm=require('./simulation');
const ORIGIN='original-bounded-field-research-station-v1',WITNESS='witnessed-bounded-field-research-station-v1',CLOSE='witnessed-field-station-access-withdrawal-v1',
 hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const ledger=s=>s.table?.realm?.arcaneFieldResearchStations;
function source(s,p,w,minute,site){
 const d=w?.details,day=Math.floor(minute/1440);
 if(w?.type!=='story'||!prose(w.text)||d?.origin!==WITNESS||d.actorId!==p.actorId||
  d.location!==site||w.day!==day+1||w.time!==E.clock({world:{minutes:minute}})||
  !int(d.radiusMetres,1,100000)||!int(d.firstDay,day+1,day+90)||!int(d.lastDay,d.firstDay,d.firstDay+89)||
  d.actualInstalledCalibratedReference!==true||d.explicitStandingIndividualPermission!==true||
  d.exclusiveMorningSlot!==true||d.personalManaOnly!==true||d.isolatedFromOthers!==true||
  !['actualPhysicalInstallation','actualMeasuredBoundary','actualCalibratedAmbientReference','actualContestableInterferenceReference','actualAuthorityAndVoluntaryAccess','actualSafeWithdrawal'].every(k=>prose(d[k])))return null;
 const siteProof=Places.originalSiteProof(s,site),region=Places.verifiedSiteRegion(site,siteProof);
 if(!region||siteProof&&siteProof.founding.worldMinute>minute)return null;
 return {origin:ORIGIN,actorId:p.actorId,identityOriginHash:p.originHash,site,region,siteProof,registeredMinute:minute,
  firstDay:d.firstDay,lastDay:d.lastDay,radiusMetres:d.radiusMetres,referenceKind:'installed-calibrated-local-reference',
  witness:structuredClone(w),witnessHash:hash(w),noUnmeasuredAmbientShiftOrExternalDraw:true};
}
function closure(s,x,w,minute){
 const day=Math.floor(minute/1440),d=w?.details;
 if(w?.type!=='story'||!prose(w.text)||d?.origin!==CLOSE||d.stationSeal!==x.seal||d.location!==x.source.site||
  d.actualWithdrawalOrClosure!==true||!prose(d.actualAuthorityAndReason)||w.day!==day+1||w.time!==E.clock({world:{minutes:minute}}))return null;
 return {stationSeal:x.seal,recordedMinute:minute,effectiveMinute:minute,witness:structuredClone(w),witnessHash:hash(w)};
}
function verify(s){
 const rows=ledger(s);if(rows===undefined)return true;
 if(!Array.isArray(rows)||rows.length>240)return false;
 try{
  let last=-1;const seen=[];
  for(const r of rows){const x=r.source,p=s.table.realm.emergentPeople?.people?.[x?.actorId?.slice(9)];
   if(!p||!People.verify(s.table.realm,p)||r.seal!==hash(x)||!int(x.registeredMinute,last,s.world.minutes)||
    !eq(source(s,p,x.witness,x.registeredMinute,x.site),x)||seen.some(y=>y.site===x.site&&y.firstDay<=x.lastDay&&x.firstDay<=y.lastDay))return false;
   if(r.closure&&(!int(r.closure.source?.recordedMinute,x.registeredMinute,s.world.minutes)||r.closure.seal!==hash(r.closure.source)||
    !eq(closure(s,r,r.closure.source.witness,r.closure.source.recordedMinute),r.closure.source)))return false;
   seen.push(x);last=x.registeredMinute;
  }
  return true;
 }catch{return false;}
}
function record(s,{actorId,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||!int(witnessIndex,0,s.log.length-1)||!verify(s))throw Error('Actual bounded field installation and standing individual permission required');
 const w=Realm.peek(s),p=w.emergentPeople?.people?.[actorId.slice(9)];
 if(!p||!People.verify(w,p)||p.status!=='active')throw Error('Actual independent practitioner identity required');
 const x=source(s,p,s.log[witnessIndex],s.world.minutes,s.world.location);
 if(!x||(ledger(s)?.length??0)>=240||ledger(s)?.some(r=>r.source.site===x.site&&r.source.firstDay<=x.lastDay&&x.firstDay<=r.source.lastDay))throw Error('Actual exclusive bounded research window required');
 const r={source:x,seal:hash(x)};(w.arcaneFieldResearchStations||=[]).push(r);
 return {privateToGM:true,stationSeal:r.seal,firstDay:x.firstDay,lastDay:x.lastDay,noProgressOrEnergyGranted:true};
}
function withdraw(s,{stationSeal,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||!int(witnessIndex,0,s.log.length-1)||!verify(s))throw Error('Actual station withdrawal witness required');
 const r=ledger(s)?.find(x=>x.seal===stationSeal);
 if(!r||r.closure||s.world.location!==r.source.site)throw Error('Actual open local research station required');
 const x=closure(s,r,s.log[witnessIndex],s.world.minutes);if(!x)throw Error('Actual authorised withdrawal required');
 r.closure={source:x,seal:hash(x)};return {privateToGM:true,withdrawn:true,stationSeal};
}
function at(s,p,q){
 if(!ledger(s)?.length||!verify(s)||q.minute!==q.day*1440+600||s.world.minutes<(q.day+1)*1440)return null;
 const e=q.offscreenOpportunity;
 if(e?.actorId!==p.actorId||e.privatePhysicalSite!==q.site||e.dailyProof?.action!=='practice'||e.dailyProof?.focus!=='arcane')return null;
 const r=ledger(s).find(r=>{const x=r.source;
  return x.actorId===p.actorId&&x.identityOriginHash===p.originHash&&x.site===q.site&&x.region===e.sourceRegionId&&
   q.day>=x.firstDay&&q.day<=x.lastDay&&x.registeredMinute<q.minute&&(!r.closure||r.closure.source.effectiveMinute>=q.minute+90);
 });
 if(!r)return null;
 const proof={stationSeal:r.seal,actorId:p.actorId,day:q.day,site:q.site,region:r.source.region,radiusMetres:r.source.radiusMetres,
  originalShiftHash:e.originalShiftHash,independentDailySourceHash:e.independentDailySourceHash,referenceKind:r.source.referenceKind};
 return {opportunitySeal:hash(proof),site:q.site,region:proof.region,radiusMetres:proof.radiusMetres,
  observedMinute:q.day*1440+540,permissionThroughMinute:q.minute+90,noExternalDraw:true,
  stationReference:proof,noNewAmbientMeasurementOrSuccessfulSurveyAssumed:true};
}
module.exports={ORIGIN,WITNESS,CLOSE,verify,at,record:(s,p)=>Core.atomic(s,t=>record(t,p)),withdraw:(s,p)=>Core.atomic(s,t=>withdraw(t,p))};
