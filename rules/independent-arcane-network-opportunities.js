'use strict';
// Dated voluntary local network survey. The original topology owner
// validates an existing connected network, not a granted external reserve.
// No automatic operation, ownership, continuing licence or formation.
const E=require('../engine'),Core=require('./core'),Places=require('../world/lived-places'),
 People=require('../world/emergent-people'),Presence=require('../world/person-presence'),Realm=require('../world/simulation'),
 Arcane=require('./arcane-higher-circles');
const ORIGIN='source-owned-independent-network-opportunity-v1',WITNESS='witnessed-independent-local-network-interface-access-v1',
 hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function source(s,p,w,minute,site){
 const d=w?.details,day=Math.floor(minute/1440);
 if(w?.type!=='story'||!prose(w.text)||d?.origin!==WITNESS||d.actorId!==p.actorId||
  d.location!==site||w.day!==day+1||w.time!==E.clock({world:{minutes:minute}})||
  !int(minute%1440,480,599)||!int(d.permissionThroughMinute,day*1440+690,(day+1)*1440-1)||
  d.voluntaryPersonalObservation!==true||d.explicitVoluntarySitePermission!==true||
  d.personalManaOnly!==true||d.isolatedFromOthers!==true||d.noAutomaticNetworkControlOrEnergyDraw!==true||
  !prose(d.actualPermissionAndAuthority)||!prose(d.actualSafeWithdrawal))return null;
 const siteProof=Places.originalSiteProof(s,site),region=Places.verifiedSiteRegion(site,siteProof);
 if(!region||siteProof&&siteProof.founding.worldMinute>minute)return null;
 const network=Arcane.networkProof(s,d,minute,site);
 return {origin:ORIGIN,actorId:p.actorId,identityOriginHash:p.originHash,site,region,siteProof,day,
  observedMinute:minute,permissionThroughMinute:d.permissionThroughMinute,network,
  witness:structuredClone(w),witnessHash:hash(w),noNetworkOwnershipOrExternalDraw:true};
}
function verify(s,p){
 const rows=p?.originalArcaneNetworkOpportunities;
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
 if(!verify(s,p)||q.minute!==q.day*1440+600)return null;
 const row=p.originalArcaneNetworkOpportunities?.find(r=>r.source.day===q.day),x=row?.source;
 if(!x&&s.table?.realm?.arcaneNetworkResearchReferences?.length)return require('../world/arcane-network-research-references').at(s,p,q);
 if(!x||x.site!==q.site||x.region!==q.offscreenOpportunity?.sourceRegionId||
  x.observedMinute>=q.minute||x.permissionThroughMinute<q.minute+90)return null;
 try{
  const network=Arcane.networkProof(s,x.witness.details,q.minute,q.site);
  if(!eq(network,x.network))return null;
  return {opportunitySeal:row.seal,site:x.site,region:x.region,observedMinute:x.observedMinute,
   permissionThroughMinute:x.permissionThroughMinute,network,noNetworkOwnershipOrExternalDraw:true};
 }catch{return null;}
}
function record(s,{actorId,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||typeof actorId!=='string'||
 !/^emergent:person_[0-9]+$/.test(actorId)||!int(witnessIndex,0,s.log.length-1))throw Error('Actual voluntary independent local network survey witness required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],minute=s.world.minutes,site=s.world.location,
  day=Math.floor(minute/1440),present=p&&Presence.resolve(w,actorId,site,day,minute%1440),
  body=s.table?.combatants?.['npc_'+p?.id];
 if(!p||!People.verify(w,p)||p.status!=='active'||!present?.presence||body?.status!=='ok'||
  body.wounds.some(x=>x!==0)||!p.originalArcaneMatrix?.completed||!verify(s,p))throw Error('Actual present healthy independent practitioner required');
 const q=source(s,p,s.log[witnessIndex],minute,site);
 if(!q||p.originalArcaneNetworkOpportunities?.some(r=>r.source.day===day)||
 (p.originalArcaneNetworkOpportunities?.length??0)>=480)throw Error('Fresh voluntary local network topology, isolation and bounded permission required');
 const row={source:q,seal:hash(q)};(p.originalArcaneNetworkOpportunities||=[]).push(row);
 return {privateToGM:true,opportunitySeal:row.seal,day,site,networkId:q.network.networkId,noFormationOrDecisionOrNetworkControl:true};
}
module.exports={ORIGIN,WITNESS,source,verify,at,record:(s,p)=>Core.atomic(s,t=>record(t,p))};
