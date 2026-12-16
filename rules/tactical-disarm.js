'use strict';
// Isolated candidate sporting disarm. A paid, real weapon is held by the
// player; a separately consenting person may attempt controlled removal.
// No invented item, weapon conversion, compulsory gift, damage or bond.
const Crypto=require('node:crypto'),E=require('../engine'),C=require('./core'),Q=require('./typed-quantity'),Combat=require('./combat'),H=require('./unified'),Gear=require('./equipment'),Impact=require('./tactical-impact');
const WITNESS='gm-witnessed-tactical-loose-weapon-recovery-v2',ORIGIN='candidate-tactical-loose-weapon-recovery-v2';
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const n=(q,k)=>{if(q?.kind!==k)throw Error('Typed witnessed disarm interface required');return Q.validate(q);};
function resolve(s,f,policy,pos,intent,decision,d,physical,person,a,b,index,motion){
 const cal=d.disarmCalibration,weapon=f.initial.weapon;
 if(!weapon||!cal||!eq(cal.originalEquippedWeapon,weapon)||!prose(cal.gripAndMaterialObservation)||!prose(cal.clearLandingAndRefereeObservation)||
  cal.noBladeOrJointInjury!==true||cal.safeUnoccupiedLanding!==true||cal.noTransferToOpponent!==true||
  n(cal.gentleLocalWork,'impact-work')!==10n||
  Impact.tissue(cal.playerTissue,10n)!==0||Impact.tissue(cal.opponentTissue,10n)!==0)
  throw Error('Actual paid training weapon and safe calibrated disarm interface required');
 const retention=n(cal.playerRetention,'force'),pull=n(cal.opponentRemovalForce,'force');
 if(!retention||!pull||pull>100n)throw Error('Unsupported measured grip-force comparison');
 require('./tactical-physical-force').validate(s,physical,cal.playerRetention,cal.playerExtendedForceSupport);
 const {pm,nm,gap}=motion(pos,f,intent,decision.action);
 if(!['retain','release_weapon','advance','yield','guard'].includes(intent))throw Error('Original disarm contest intent required');
 if(intent==='release_weapon'&&(pm||nm))throw Error('Safe voluntary release requires stationary supported landing');
 const ready=decision.action==='disarm'&&gap===0&&pm===0&&nm===0;
 let check=null,removed=false,feasibility='out-of-reach-or-not-attempted';
 a.stamina--;b.stamina--;
 if(intent==='release_weapon'){removed=true;feasibility='voluntary-release';}
 else if(ready){
  const resistance=retention+(intent==='retain'?20n:0n);
  if(pull>=2n*resistance){removed=true;feasibility='removal-force-dominates';}
  else if(2n*pull<resistance)feasibility='removal-physically-unsupported';
  else{
   feasibility='contested';check=C.check(s,{modifier:Math.floor((person.mechanicalFoundation.baselineAttributes.str-10)/2),dc:Math.max(2,Math.min(100,a.defense+(intent==='retain'?2:0))),difficultyContext:require('./situational-difficulty').forActor(d,'opponent'),label:'Independent attempt to remove held training weapon',risky:false,privateDisplay:true,independentRngOwner:person});
   removed=check.success;
  }
 }
 let next={...pos,playerCentre:pos.playerCentre+pm,opponentCentre:pos.opponentCentre+nm};
 let outcome=null,dt=4000000n,drop=null;
 if(removed){
  dt=1000000n;
  if(pm||nm)throw Error('Unsupported moving disarm contact');
  drop={item:weapon.item,assetRoot:weapon.assetRoot,actionId:weapon.actionId,location:s.world.location,landingMillimetres:pos.playerCentre,
   contactAt:Q.make('elapsed',dt),quantity:1,noOwnershipTransfer:true,originalEntrySeal:f.entrySeal};
  outcome={kind:'disarm',winner:'opponent'};
 }else{
  const L=policy.laneMillimetres,pg=f.geometry.playerSupportHalfWidth,bg=f.geometry.opponentSupportHalfWidth,
   outsideP=next.playerCentre+pg<=0||next.playerCentre-pg>=L,outsideN=next.opponentCentre+bg<=0||next.opponentCentre-bg>=L;
  if(outsideP||outsideN)outcome={kind:'boundary-exit',winner:outsideP&&outsideN?'draw':outsideP?'opponent':'player'};
  else if(index===policy.maxExchanges)outcome={kind:'weapon-retained',winner:'player'};
 }
 next.elapsed=Q.add(pos.elapsed,Q.make('elapsed',dt));
 Combat.harm(s,a,0);Combat.harm(s,b,0);H.sync(s);
 return {decision,intent,position:next,playerCheck:null,opponentCheck:check,playerCost:1,opponentCost:1,actionDuration:Q.make('elapsed',dt),
  disarmEvent:{feasibility,contactPossible:ready,weaponReleased:removed},outcome,noNewWounds:true,...(drop?{droppedWeapon:drop}:{})};
}
function drop(s,completion,weapon){
 const f=completion.battle,asset=Gear.ownedAsset(s,weapon.item),actual=require('./tactical-actions').weaponSource(s);
 if(!eq(actual,f.initial.weapon)||asset.quantity!==1||asset.originalRoot!==weapon.assetRoot||weapon.quantity!==1||
  !C.conservedItems({sourceBefore:1,sourceAfter:0,targetBefore:0,targetAfter:1,amount:1}))
  throw Error('Original equipment and physical drop must conserve the actual item');
 // Nonstackable gear is not E.RESOURCES; use its same original owner
 // representation as the verified voluntary weapon-transfer path.
 s.player.inventory[weapon.item]=0;delete s.player.equippedWeapon;
 completion.groundWeapon=structuredClone(weapon);
}
function verifyDrop(s,q){
 const f=q.battle,last=f.rows.at(-1).source.result,w=last.droppedWeapon;
 if(q.outcome.kind!=='disarm'){
  if(w||q.groundWeapon)throw Error('No physical drop without an actual disarm');
  return true;
 }
 const initial=f.initial.weapon,prior=f.rows.at(-1).source.witness.details,asset=w&&Gear.ownedAsset(s,w.item);
 if(!w||!eq(w,q.groundWeapon)||!initial||w.assetRoot!==initial.assetRoot||w.item!==initial.item||w.actionId!==initial.actionId||
  asset.originalRoot!==w.assetRoot||w.quantity!==1||w.noOwnershipTransfer!==true||w.originalEntrySeal!==f.entrySeal||
  w.location!==prior.location||w.landingMillimetres!==last.position.playerCentre||
  !eq(w.contactAt,Q.make('elapsed','1000000'))||!eq(last.actionDuration,w.contactAt)||last.disarmEvent?.weaponReleased!==true||
  q.outcome.winner!=='opponent'||!(last.intent==='release_weapon'||last.decision.action==='disarm'))
  throw Error('Unverified original physical disarm and loose item');
 return true;
}
function outstanding(s){
 require('./tactical-actions').clockCarry(s);
 const drops=(s.table.tacticalEncounterHistory||[]).filter(x=>x.source.groundWeapon),recoveries=s.table.tacticalWeaponRecoveries||[];
 if(!Array.isArray(recoveries)||recoveries.length>drops.length)throw Error('Invalid original loose weapon recovery history');
 const byId=new Map(drops.map(row=>[row.source.openingSeal,row])),used=new Set();
 for(const r of recoveries){
  const q=r?.source,row=byId.get(q?.openingSeal),w=row?.source.groundWeapon,d=q?.witness?.details;
  if(!q||r.seal!==hash(q)||!w||used.has(q.openingSeal)||q.origin!==ORIGIN||q.originalDropSeal!==row.seal||
   !eq(q.weapon,w)||q.location!==w.location||!Number.isInteger(q.started)||q.started<row.source.finished||
   q.finished!==q.started+1||q.finished>s.world.minutes||q.witnessHash!==hash(q.witness)||
   q.witness?.type!=='story'||!prose(q.witness.text)||q.witness.time!==E.clock({world:{minutes:q.started}})||
   d?.origin!==WITNESS||d.openingSeal!==q.openingSeal||d.assetRoot!==w.assetRoot||d.location!==w.location||
   d.item!==w.item||d.originalWeaponStillThere!==true||d.safeAccessibleGround!==true||!prose(d.groundObservation)||
   q.inventoryBefore!==0||q.inventoryAfter!==1||q.noAutomaticEquip!==true)
   throw Error('Unverified physical weapon recovery receipt');
  used.add(q.openingSeal);
 }
 const pending=drops.filter(x=>!used.has(x.source.openingSeal)),roots=new Set();
 for(const row of pending){
  const w=row.source.groundWeapon,asset=Gear.ownedAsset(s,w.item);
  if(roots.has(w.assetRoot)||asset.quantity!==0||asset.originalRoot!==w.assetRoot||s.player.equippedWeapon===w.item)
   throw Error('Loose weapon and carried equipment cannot be duplicated');
  roots.add(w.assetRoot);
 }
 return pending;
}
function recover(s,{openingSeal,witnessIndex,...extra}={}){
 if(s.mechanicsVersion!==2||s.battle||s.encounter||Object.keys(extra).length||!Number.isInteger(witnessIndex)||witnessIndex<0||
  s.table?.realm?.riftWalk?.active||(s.world.planeId&&s.world.planeId!=='mortal'))
  throw Error('Actual local safe original dropped weapon recovery required');
 const row=outstanding(s).find(x=>x.source.openingSeal===openingSeal),w=row?.source.groundWeapon,
  ev=s.log[witnessIndex],d=ev?.details;
 if(!w||w.location!==s.world.location||ev?.type!=='story'||!prose(ev.text)||ev.day!==E.day(s)||ev.time!==E.clock(s)||
  d?.origin!==WITNESS||d.openingSeal!==openingSeal||d.assetRoot!==w.assetRoot||d.item!==w.item||d.location!==w.location||
  !prose(d.groundObservation)||d.originalWeaponStillThere!==true||d.safeAccessibleGround!==true||
  Combat.get(s,'player').status!=='ok'||!C.conservedItems({sourceBefore:1,sourceAfter:0,targetBefore:0,targetAfter:1,amount:1}))
  throw Error('Current observed accessible original loose weapon required');
 const trial=structuredClone(s),minute=trial.world.minutes,source={origin:ORIGIN,openingSeal,originalDropSeal:row.seal,weapon:w,location:w.location,
  started:minute,finished:minute+1,witness:structuredClone(ev),witnessHash:hash(ev),inventoryBefore:0,inventoryAfter:1,noAutomaticEquip:true};
 trial.player.inventory[w.item]=1;(trial.table.tacticalWeaponRecoveries||=[]).push({source,seal:hash(source)});
 E.advance(trial,1);require('./world').finalizeTime(trial,minute);H.sync(trial,{source:'legacy'});outstanding(trial);
 C.event(trial,'equipment','The original dropped training weapon is physically recovered, but not readied.',{item:w.item,openingSeal,elapsedMinutes:1});
 Object.assign(s,trial);return {recovered:true,item:w.item,elapsedMinutes:1,noAutomaticEquip:true};
}
module.exports=Object.freeze({WITNESS,resolve,drop,verifyDrop,outstanding,recover});
