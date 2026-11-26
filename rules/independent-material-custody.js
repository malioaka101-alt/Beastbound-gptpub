'use strict';
// Real finite material custody for existing independently acting humans.
// Starts EMPTY: no occupation, family or ordinary abstract funds create
// stock. Initial supported acquisition is an actual voluntary PC gift.
// Consumers debit this owner, never the PC bag or a duplicate shadow pool.
const Crypto=require('node:crypto'),E=require('../engine'),Core=require('./core'),
 U=require('./unified'),World=require('./world'),Realm=require('../world/simulation'),
 People=require('../world/emergent-people'),Presence=require('../world/person-presence');
const ORIGIN='source-owned-independent-human-material-custody-v1',
 OFFER='witnessed-independent-human-material-offer-v1',
 POCKET_TRANSFER='witnessed-independent-original-pocket-material-transfer-v1',
 MANUSCRIPT_WRITE='gm-witnessed-independent-authored-technique-manuscript-v2',
 MANUSCRIPT_TRANSFER='gm-witnessed-voluntary-technique-manuscript-transfer-v2',
 MANUSCRIPT_READ='gm-witnessed-owned-technique-manuscript-reading-v2',
 MANUSCRIPT_MINUTES=30,TRANSFER_MINUTES=5,
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(v,a=0,b=1000000000)=>Number.isInteger(v)&&v>=a&&v<=b;
const stockCount=(bag,item)=>bag[item]||0;
const Kin=()=>require('./resonant-kin-archive');
const purposes=Object.freeze({'origin-relic-seeding':'witnessed-human-origin-integration-stage-v1','human-evolution':'witnessed-independent-human-constitutional-clinical-transition-v1','body-upkeep':'witnessed-unique-physique-metabolic-maintenance-v1','rift-pocket-build':'gm-observed-anchored-rift-pocket-v-v1','rift-boundary-domain':'gm-observed-original-spatial-domain-v1'});
function entries(value){
 if(!value||Object.getPrototypeOf(value)!==Object.prototype)return null;
 const e=Object.entries(value);
 if(!e.length||e.length>8||e.some(([k,v])=>!Object.hasOwn(E.RESOURCES,k)||!int(v,1,100000)))return null;
 return e;
}
function witnessValid(q,p){
 const w=q.witness,d=w?.details;
 return w?.type==='story'&&typeof w.text==='string'&&w.text.includes(p.name)&&
  w.day===q.day+1&&w.time===E.clock({world:{minutes:q.minute}})&&
  d?.actorId===p.actorId&&d.location===q.site&&q.witnessHash===hash(w);
}
// A pocket's source seal is a real previously completed local construction.
// This read checks the exact envelope; the original spatial owner separately
// replays the actual check and physical prerequisites. No recursive verifier.
function pocketSource(p,seal,id){
 const r=p.originalRiftLocalSpatial?.sessions?.find(x=>x.seal===seal),
  q=r?.source,d=q?.witness?.details;
 if(!r||r.seal!==hash(q)||q.kind!=='pocket'||q.actorId!==p.actorId||!q.accepted||
  q.check?.success!==true||d?.pocketId!==id||q.site!=='ruins'||
  !int(q.plannedMinutes,180,480)||!int(d.capacityUnits,1,8)||!int(d.lifetimeHours,24,336))return null;
 return {id,capacity:d.capacityUnits,opened:q.minute+q.plannedMinutes,
  expiresAt:q.minute+q.plannedMinutes+d.lifetimeHours*60,site:q.site};
}
function pocketWitness(q,p,space){
 const d=q.witness?.details;
 return witnessValid(q,p)&&d.origin===POCKET_TRANSFER&&q.site===space.site&&
  q.minute>=space.opened&&q.minute+5<=space.expiresAt&&
  d.pocketId===space.id&&d.direction===q.direction&&d.item===q.item&&d.units===q.units&&
  ['store','retrieve'].includes(q.direction)&&Object.hasOwn(E.RESOURCES,q.item)&&int(q.units,1,8);
}
function pocketMovement(bag,stock,space,item,direction,units){
 const held=stockCount(bag,item),inside=stockCount(stock,item),store=direction==='store',
  carriedAfter=held+(store?-units:units),insideAfter=inside+(store?units:-units);
 if(!Core.conservedItems({sourceBefore:store?held:inside,sourceAfter:store?carriedAfter:insideAfter,
  targetBefore:store?inside:held,targetAfter:store?insideAfter:carriedAfter,amount:units})||
  Object.values(stock).reduce((a,b)=>a+b,0)+(store?units:-units)>space.capacity)return null;
 return {carriedBefore:held,carriedAfter,insideBefore:inside,insideAfter};
}
function applyPocket(bag,stock,item,m){
 if(m.carriedAfter)bag[item]=m.carriedAfter;else delete bag[item];
 if(m.insideAfter)stock[item]=m.insideAfter;else delete stock[item];
}
// Unique authored pages use the original material custody chain, not
// a second stock account. The form is learned before the page is written.
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const playerId=s=>s.player?.capabilityProfile?.grouped?.source?.actorId;
// Same single-author journal shape, but the real player bag remains the
// source of all stackable material. No NPC stock or second PC inventory.
function playerAuthor(s){
 const src=s.player?.capabilityProfile?.grouped?.source;
 if(s.mechanicsVersion!==2||!src||typeof src.actorId!=='string'||!src.actorId.startsWith('player:'))return null;
 require('./character').candidatePhenotype(s);
 return {actorId:src.actorId,originHash:src.individualOriginHash,name:s.player.name,
  originalMaterialCustody:s.player.originalMaterialCustody,playerAuthor:true};
}
function authorIdentity(s,id){
 return id===playerId(s)?playerAuthor(s):manuscriptPerson(s,id);
}
function playerLearnedManuscript(s,id,mode,minute,seal,designId){
 if(id==='cultivation_method'&&mode==='composed')return require('./cultivation-methods').historicalPlayer(s,designId,minute,seal);
 if(id==='body_adaptive_control'&&mode==='composed')return designId===undefined?require('./body-living-physiques').historicalAdaptiveTechnique(s,minute,seal):null;
 if(mode===null){
  if(designId!==undefined)return null;
  const known=id==='qi_strike'?require('./meridian-qi-strike').candidateLearned(s):
   require('./self-taught-basic-techniques').directLearned(s,id);
  return known?.attemptSeal===seal&&int(known.learnedAtMinute,0,minute)?
   {originalSourceHash:seal,learnedAtMinute:known.learnedAtMinute}:null;
 }
 if(typeof designId!=='string'||mode!=='composed'&&!['arcane_spark','arcane_ward','qi_strike'].includes(id))return null;
 const known=require('./creation-design').earnedPersonal(s,designId),v=known.candidateVariation;
 return known.earnedVariation===true&&known.signatureMode===mode&&
  v?.sourceSeal===seal&&int(v.learnedAtMinute,0,minute)&&known.characterBasis.source.techniqueId===id?
  {originalSourceHash:seal,learnedAtMinute:v.learnedAtMinute,...(v.law.properties?{composition:structuredClone(v.law.properties)}:{})}:null;
}
function learnedManuscript(s,p,id,mode,minute,seal,historical=false){
 if(id==='cultivation_method'&&mode==='composed'){
  const known=require('./cultivation-methods').historicalIndependent(s,p,minute,seal),a=known?.method;
  return known?{originalSourceHash:seal,learnedAtMinute:known.demonstratedMinute,composition:{system:a.system,target:a.target,order:a.order,name:'Independently demonstrated cultivation routine'}}:null;
 }
 if(id==='soul_perception'&&mode==='composed')
  return require('./independent-original-higher-architectures').historicalSoulPerception(s,p,minute,seal);
 if(id==='rift_sense'&&mode==='composed')
  return require('./independent-original-rift-anchor-applications').historicalLearned(s,p,minute,seal);
 if(id==='body_adaptive_control'&&mode==='composed')
  return require('./independent-original-body-living-physiques').historicalAdaptiveTechnique(s,p,minute,seal);
 const Study=require('./independent-original-basic-techniques');
 if(id==='arcane_spark'||id==='arcane_ward')
  return Study.historicalLearned(s,p,id,mode,minute,seal);
 return id==='qi_strike'&&mode===null?require('./independent-original-qi-strike').historicalLearned(s,p,minute,seal):null;
}
function manuscriptWrite(s,p,q,historical=false){
 const d=q.witness.details,body=s.table?.combatants?.[p.playerAuthor?'player':'npc_'+p.id];
 if(s.mechanicsVersion!==2||d.origin!==MANUSCRIPT_WRITE||d.decision!=='accepted'||
  (typeof d.techniqueId!=='string'||!/^[a-z][a-z0-9_]{2,80}$/.test(d.techniqueId)||!['arcane_spark','arcane_ward','qi_strike'].includes(d.techniqueId)&&d.variationMode!=='composed')||
  ![null,'precision','impact','economy','composed'].includes(d.variationMode??null)||
  !prose(d.actualWrittenPage)||!prose(d.actualToolsAndReed)||!prose(d.independentAuthorReply)||
  d.ownMethodAndVoluntaryWriting!==true||d.noActivePowerOrAutomaticLearning!==true||
  !eq(q.items,{marsh_reed:1})||q.finishedMinute!==q.minute+MANUSCRIPT_MINUTES||
  q.finishedMinute>s.world.minutes||
  !int(q.staminaBefore,1,100000)||q.staminaAfter!==q.staminaBefore-1||
  (p.playerAuthor?(!body||q.bodySeal!==p.originHash||!E.LOCATIONS[q.site]||
   !int(q.playerBefore,1,100000)||q.playerAfter!==q.playerBefore-1):
   (!body?.npcOrigin||body.npcOrigin.seal!==q.bodySeal||
    !Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||
    !Presence.historicalEmergentShift(p,q.shift,q.site,q.finishedMinute))))return null;
 const known=p.playerAuthor?playerLearnedManuscript(s,d.techniqueId,d.variationMode??null,q.minute,d.learnedSourceHash,d.designId):
  learnedManuscript(s,p,d.techniqueId,d.variationMode??null,q.minute,d.learnedSourceHash,historical);
 if(!known)return null;
 const id='technique_manuscript_'+hash({actorId:p.actorId,witnessHash:q.witnessHash}).slice(0,24);
 if(q.manuscriptId!==id)return null;
 return {id,authorId:p.actorId,authorName:p.name,authorOriginHash:p.originHash,
  techniqueId:d.techniqueId,variationMode:d.variationMode??null,learnedSourceHash:known.originalSourceHash,
  learnedAtMinute:known.learnedAtMinute,...(known.composition?{composition:known.composition}:{}),page:d.actualWrittenPage,createdMinute:q.finishedMinute,
  ownerId:p.actorId,creationSeal:hash(q),lastTransferSeal:null};
}
// The author's journal remains the single origin of this unique object;
// later transfers need the current owner and recipient, not the author.
// These helpers do not grant rights from name, surname, kinship or rank.
function manuscriptPerson(s,id){
 if(typeof id!=='string'||!/^emergent:person_[0-9]+$/.test(id))return null;
 const w=Realm.peek(s),a=w?.emergentPeople?.people?.[id.slice(9)];
 return a?.actorId===id&&People.verify(w,a)?a:null;
}
function transferPeople(s,q){
 const d=q.witness.details,pc=playerId(s),ids=[d.fromId,d.toId];
 if(!pc||ids[0]===ids[1]||!Array.isArray(q.participants))return false;
 const actors=ids.filter(id=>id!==pc);
 if(!actors.length||q.participants.length!==actors.length)return false;
 return actors.every((id,i)=>{
  const a=manuscriptPerson(s,id),e=q.participants[i];
  return a&&e?.actorId===id&&e.originHash===a.originHash&&
   q.witness.text.includes(a.name)&&
   Presence.historicalEmergentShift(a,e.shift,q.site,q.minute)&&
   Presence.historicalEmergentShift(a,e.shift,q.site,q.finishedMinute);
 });
}
function liveTransferPeople(s,d,witness,minute,site){
 const pc=playerId(s),ids=[d.fromId,d.toId],w=Realm.peek(s);
 if(!pc||ids[0]===ids[1])throw Error('Two distinct actual manuscript participants required');
 return ids.filter(id=>id!==pc).map(id=>{
  const a=manuscriptPerson(s,id),shift=a&&Presence.resolve(w,id,site,Math.floor(minute/1440),minute%1440)?.presence;
  if(!a||a.status!=='active'||a.ageBand!=='adult, exact birthday not established'||a.fatigue>85||
   !shift||!witness.text.includes(a.name)||!s.chatRuntime?.scene?.includes(a.name)||
   U.currentNpcWoundCondition(s,id)?.workAndOrdinaryPracticeBlocked||
   !Presence.historicalEmergentShift(a,shift,site,minute+TRANSFER_MINUTES))
   throw Error('Actual current consenting manuscript participants must both be present and able to act');
  return {actorId:id,originHash:a.originHash,shift:structuredClone(shift)};
 });
}
function manuscriptTransfer(s,p,q,asset){
 const d=q.witness.details,pc=playerId(s);
 if(s.mechanicsVersion!==2||!pc||!asset||d.origin!==MANUSCRIPT_TRANSFER||d.decision!=='accepted'||
  d.manuscriptId!==asset.id||q.manuscriptId!==asset.id||q.originalCreationSeal!==asset.creationSeal||
  d.fromId!==asset.ownerId||d.fromId===d.toId||
  !prose(d.actualHandoff)||!prose(d.independentOwnerReply)||d.bothFreelyAgree!==true||
  d.permanentPhysicalTransfer!==true||d.noCopyOrAutomaticLearning!==true||
  q.finishedMinute!==q.minute+TRANSFER_MINUTES||q.finishedMinute>s.world.minutes||
  !eq(q.items,{})||(q.participants===undefined?
   !([p.actorId,pc].includes(d.fromId)&&[p.actorId,pc].includes(d.toId))||
   !Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||
   !Presence.historicalEmergentShift(p,q.shift,q.site,q.finishedMinute):
   !transferPeople(s,q))||
  !Core.conservedItems({sourceBefore:1,sourceAfter:0,targetBefore:0,targetAfter:1,amount:1}))return null;
 const archive=d.kinArchive!==undefined?Kin().designate(s,asset,d,q.finishedMinute):asset.kinArchive;
 return {...asset,ownerId:d.toId,lastTransferSeal:hash(q),...(archive?{kinArchive:archive}:{})};
}
function replay(s,p,asOf=s.world.minutes,historicalStudy=false){
 const r=p?.originalMaterialCustody;
 if(r===undefined)return {bag:{},pockets:Object.create(null),manuscripts:{}};
 const w=Realm.peek(s);
 if(!w||(!p.playerAuthor&&!People.verify(w,p))||r.origin!==ORIGIN||!Array.isArray(r.rows)||
  !r.rows.length||r.rows.length>960)return null;
 const bag={},pockets=Object.create(null),manuscripts={},used=new Set(),offerDays=new Set();let last=0;
 if(!int(asOf,0,s.world.minutes))return null;
 for(const row of r.rows){
  const q=row?.source;
  // Only the historical learning proof uses a chronological prefix.
  // Full custody and public status continue to validate every row.
  if(historicalStudy&&q&&int(q.minute,0,s.world.minutes)&&
   (q.minute>asOf||((q.kind==='manuscript-write'||q.kind==='manuscript-transfer')&&q.finishedMinute>asOf)))break;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==p.actorId||
   q.identityOriginHash!==p.originHash||!int(q.minute,last,s.world.minutes)||
   q.day!==Math.floor(q.minute/1440)||
   (q.kind==='manuscript-transfer'&&q.participants!==undefined?
    q.witness?.type!=='story'||q.witness.day!==q.day+1||q.witness.time!==E.clock({world:{minutes:q.minute}})||
    q.witness.details?.actorId!==p.actorId||q.witness.details.location!==q.site||q.witnessHash!==hash(q.witness):
    !witnessValid(q,p))||used.has(q.witnessHash)||
   !eq(q.before,bag)||(q.kind==='manuscript-transfer'?!eq(q.items,{}):!entries(q.items)))return null;
  if(p.playerAuthor&&!['manuscript-write','manuscript-transfer'].includes(q.kind))return null;
  if(q.kind==='offer'){
   const d=q.witness.details,sh=q.shift,rng={rngState:q.rngBefore},
    offerKey=q.day+'|'+Object.keys(q.items).join('|');
   if(d.origin!==OFFER||!eq(d.items,q.items)||Object.keys(q.items).length!==1||
    Object.values(q.items)[0]>20||offerDays.has(offerKey)||
    !sh||sh.hash!==hash(Object.fromEntries(Object.entries(sh).filter(([k])=>k!=='hash')))||
    sh.actorId!==p.actorId||sh.originHash!==p.originHash||sh.location!==q.site||
    !int(sh.fromDay)||sh.throughDay-sh.fromDay!==5||sh.scheduledAtDay!==sh.fromDay||
    sh.fromDay>q.day||sh.throughDay<q.day||!int(q.rngBefore,1,4294967295)||
    q.personality!==p.personality||!int(q.fatigue,0,100)||
    q.chance!==People.originalItemGiftChance(q.personality,q.fatigue)||
    q.draw!==Core.die(rng,100)||q.rngAfter!==rng.rngState||
    q.accepted!==(rng.rngState/4294967296<q.chance)||
    q.minute+5>s.world.minutes||q.noObligationOrConsentToOtherAct!==true)return null;
   const [item,qty]=Object.entries(q.items)[0],before=stockCount(bag,item);
   if(!int(q.playerBefore,qty,100000)||
    q.playerAfter!==(q.accepted?q.playerBefore-qty:q.playerBefore))return null;
   if(q.accepted){
    if(!Core.conservedItems({sourceBefore:q.playerBefore,sourceAfter:q.playerAfter,
     targetBefore:before,targetAfter:before+qty,amount:qty}))return null;
    bag[item]=before+qty;
   }
   offerDays.add(offerKey);last=q.minute+5;
  }else if(q.kind==='consume'){
   if(!Object.hasOwn(purposes,q.purpose)||q.witness.details.origin!==purposes[q.purpose]||
    (q.purpose==='origin-relic-seeding'&&q.witness.details.step!==3)||
    (q.purpose==='human-evolution'&&!eq(q.items,{moss_crystal:1}))||
    (q.purpose==='body-upkeep'&&(q.witness.details.cycle!==7||!eq(q.items,{clean_rations:1})))||
    (q.purpose==='rift-pocket-build'&&!eq(q.items,q.witness.details.materials))||
    (q.purpose==='rift-boundary-domain'&&!eq(q.items,require('./rift-boundary-domain').MATERIALS))||q.noItemCreation!==true)return null;
   const consumer=(q.purpose==='origin-relic-seeding'?p.originalOriginIntegrations?.rows:q.purpose==='human-evolution'?p.originalHumanEvolution?.rows:q.purpose==='body-upkeep'?p.originalBodyLivingPhysiques?.sessions:q.purpose==='rift-boundary-domain'?p.originalRiftBoundaryDomains?.rows:p.originalRiftLocalSpatial?.sessions)?.find(x=>x?.source?.witnessHash===q.witnessHash);
   if(!consumer||consumer.seal!==hash(consumer.source)||consumer.source.actorId!==p.actorId||consumer.source.minute!==q.minute||consumer.source.accepted!==true||
    (q.purpose==='origin-relic-seeding'?(consumer.source.step!==3||consumer.source.material?.mode!=='inventory'||consumer.source.material.materialDebitSeal!==row.seal||!eq(q.items,{[consumer.source.material.item]:consumer.source.material.quantity})):q.purpose==='human-evolution'?(consumer.source.kind!=='transition'||consumer.source.materialDebitSeal!==row.seal):q.purpose==='body-upkeep'?(consumer.source.kind!=='sustain'||consumer.source.foodDebitSeal!==row.seal):(consumer.source.kind!==(q.purpose==='rift-boundary-domain'?'domain':'pocket')||consumer.source.materialDebitSeal!==row.seal)))return null;
   for(const [item,qty] of Object.entries(q.items)){
    const left=stockCount(bag,item)-qty;if(left<0)return null;
    if(left)bag[item]=left;else delete bag[item];
   }
   last=q.minute;
  }else if(q.kind==='manuscript-write'){
   const asset=manuscriptWrite(s,p,q,historicalStudy),left=stockCount(bag,'marsh_reed')-1;
   if(!asset||(!p.playerAuthor&&left<0)||manuscripts[asset.id])return null;
   if(!p.playerAuthor){if(left)bag.marsh_reed=left;else delete bag.marsh_reed;}
   manuscripts[asset.id]=asset;last=q.finishedMinute;
  }else if(q.kind==='manuscript-transfer'){
   const asset=manuscriptTransfer(s,p,q,manuscripts[q.manuscriptId]);
   if(!asset)return null;
   manuscripts[asset.id]=asset;last=q.finishedMinute;
  }else if(q.kind==='pocket-transfer'){
   const space=pocketSource(p,q.pocketSeal,q.pocketId);
   if(!space||!pocketWitness(q,p,space)||!eq(q.items,{[q.item]:q.units})||
    q.minute+5>s.world.minutes||q.noItemCreation!==true)return null;
   const consumer=p.originalRiftLocalSpatial?.transfers?.find(x=>x?.source?.custodySeal===row.seal);
   if(!consumer||consumer.seal!==hash(consumer.source)||consumer.source.accepted!==true||consumer.source.actorId!==p.actorId||
    consumer.source.witnessHash!==q.witnessHash||consumer.source.minute!==q.minute||consumer.source.pocketSeal!==q.pocketSeal)return null;
   const stock=pockets[q.pocketId]||{};
   if(!eq(q.pocketBefore,stock))return null;
   const m=pocketMovement(bag,stock,space,q.item,q.direction,q.units);
   if(!m||!eq(q.movement,m))return null;
   applyPocket(bag,stock,q.item,m);pockets[q.pocketId]=stock;
   if(!eq(q.pocketAfter,stock))return null;
   last=q.minute+5;
  }else return null;
  if(!eq(bag,q.after))return null;
  used.add(q.witnessHash);
 }
 // Validate all later events too; project only ownership back to the
 // requested learning minute. Historical ordinary material stock is not returned.
 if(!historicalStudy&&asOf<s.world.minutes){
  for(const [id,asset] of Object.entries(manuscripts)){
   if(asset.createdMinute>asOf){delete manuscripts[id];continue;}
   const transfer=r.rows.filter(x=>x.source.kind==='manuscript-transfer'&&x.source.manuscriptId===id&&x.source.finishedMinute<=asOf).at(-1);
   manuscripts[id]={...asset,ownerId:transfer?.source.witness.details.toId??p.actorId,lastTransferSeal:transfer?.seal??null};
   if(manuscripts[id].kinArchive?.preservationMinute>asOf)delete manuscripts[id].kinArchive;
  }
 }
 return {bag,pockets,manuscripts};
}
function snapshot(s,p){
 const state=replay(s,p);if(!state)throw Error('Original independent material custody source altered');
 return state;
}
function held(s,p){return snapshot(s,p).bag;
}
function verify(s,p){try{return replay(s,p)!==null;}catch{return false;}}
function offer(s,{actorId,witnessIndex,...extra}={}){
 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,s.log.length-1))throw Error('Only a present individual and witnessed real material offer are accepted');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],minute=s.world.minutes,
  day=Math.floor(minute/1440),site=s.world.location,present=p&&Presence.resolve(w,actorId,site,day,minute%1440),
  witness=structuredClone(s.log[witnessIndex]),items=witness?.details?.items,es=entries(items);
 if(!p||!People.verify(w,p)||p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  !present?.presence||s.battle||s.encounter||s.table?.combatants?.player?.status!=='ok'||
  U.currentNpcWoundCondition(s,actorId)?.workAndOrdinaryPracticeBlocked||
  !s.chatRuntime?.scene?.includes(p.name)||!es||es.length!==1||es[0][1]>20||
  witness.details?.origin!==OFFER||!witnessValid({witness,witnessHash:hash(witness),day,minute,site},p))
  throw Error('Actual present adult, fresh witnessed offer and owned source-defined resource required');
 const before=held(s,p),[item,qty]=es[0],r=p.originalMaterialCustody||{origin:ORIGIN,rows:[]},
  witnessHash=hash(witness),playerBefore=s.player.inventory?.[item]||0,
  plan=U.planItems(s,{[item]:-qty});
 if(r.rows.length>=960||r.rows.some(x=>x.source.witnessHash===witnessHash||
  x.source.kind==='offer'&&x.source.day===day&&Object.hasOwn(x.source.items,item))||
  stockCount(before,item)+qty>100000)throw Error('Original material offer already answered or capacity unavailable');
 const rngBefore=p.rngState,chance=People.originalItemGiftChance(p.personality,p.fatigue),
  draw=Core.die(p,100),accepted=p.rngState/4294967296<chance,after=structuredClone(before);
 if(accepted){U.applyItems(s,plan);after[item]=stockCount(after,item)+qty;}
 const source={origin:ORIGIN,kind:'offer',actorId,identityOriginHash:p.originHash,site,day,minute,
  witness,witnessHash,shift:structuredClone(present.presence),items,before,after,
  playerBefore,playerAfter:accepted?playerBefore-qty:playerBefore,rngBefore,rngAfter:p.rngState,
  personality:p.personality,fatigue:p.fatigue,chance,draw,accepted,noObligationOrConsentToOtherAct:true};
 r.rows.push({source,seal:hash(source)});p.originalMaterialCustody=r;
 E.advance(s,5);World.finalizeTime(s,minute);
 if(!verify(s,p))throw Error('Original material offer fails custody replay');
 Core.event(s,'story',p.name+(accepted?' accepts the offered material.':' declines the offered material.'),{
  actorId,item,quantity:qty,accepted,noObligationOrConsentToOtherAct:true});
 return {actorId,accepted,item,quantity:qty,transferred:accepted,elapsedMinutes:5,noObligationOrConsentToOtherAct:true};
}
function canConsume(s,p,items){
 const es=entries(items);if(!es)return false;
 const bag=held(s,p);return es.every(([item,qty])=>stockCount(bag,item)>=qty);
}
// Internal only; the calling original action owns the check and time.
// A debit is inseparably bound to that original procedure's fresh witness.
function consume(s,p,items,purpose,witness){
 if(!Object.hasOwn(purposes,purpose)||!canConsume(s,p,items))throw Error('Actually held compatible material is required');
 const r=p.originalMaterialCustody,minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,
  witnessHash=hash(witness),before=held(s,p),after=structuredClone(before);
 if(r.rows.length>=960||r.rows.some(x=>x.source.witnessHash===witnessHash)||
  !s.log.some(x=>hash(x)===witnessHash)||
  !witnessValid({witness,witnessHash,day,minute,site},p)||witness.details.origin!==purposes[purpose]||
  (purpose==='origin-relic-seeding'&&witness.details.step!==3)||
  (purpose==='human-evolution'&&!eq(items,{moss_crystal:1}))||
  (purpose==='body-upkeep'&&(witness.details.cycle!==7||!eq(items,{clean_rations:1})))||
  (purpose==='rift-pocket-build'&&!eq(items,witness.details.materials))||
  (purpose==='rift-boundary-domain'&&!eq(items,require('./rift-boundary-domain').MATERIALS)))throw Error('Fresh original witnessed material consumption required');
 for(const [item,qty] of Object.entries(items)){
  after[item]-=qty;if(!after[item])delete after[item];
 }
 const source={origin:ORIGIN,kind:'consume',actorId:p.actorId,identityOriginHash:p.originHash,
  day,minute,site,witness:structuredClone(witness),witnessHash,items:structuredClone(items),
  purpose,before,after,noItemCreation:true};
 const seal=hash(source);r.rows.push({source,seal});
 // The consuming original owner seals its linked receipt before any clock
 // advancement; both ledgers must then pass the complete replay.
 return seal;
}
function debitProof(s,p,seal,items,purpose,witnessHash,minute){
 if(!verify(s,p))return false;
 const q=p.originalMaterialCustody?.rows.find(x=>x.seal===seal)?.source;
 return !!q&&q.kind==='consume'&&q.purpose===purpose&&q.witnessHash===witnessHash&&
  q.minute===minute&&eq(q.items,items);
}
function pocketContents(s,p,id){return snapshot(s,p).pockets[id]||{};}
function canMovePocket(s,p,space,details){
 const {item,direction,units}=details;
 if(!Object.hasOwn(E.RESOURCES,item)||!['store','retrieve'].includes(direction)||!int(units,1,8))return false;
 const state=snapshot(s,p),stock=state.pockets[space.pocketId]||{};
 return !!pocketMovement(state.bag,stock,space,item,direction,units);
}
// Internal deterministic transfer. The spatial owner establishes co-presence,
// independent acceptance and real Stamina, then advances exactly five minutes.
function movePocket(s,p,space,witness){
 const minute=s.world.minutes,day=Math.floor(minute/1440),site=s.world.location,d=witness?.details,
  proof=pocketSource(p,space.sourceSeal,space.pocketId),witnessHash=hash(witness),
  r=p.originalMaterialCustody;
 if(!proof||!r||r.rows.length>=960||r.rows.some(x=>x.source.witnessHash===witnessHash)||
  !s.log.some(x=>hash(x)===witnessHash)||
  !pocketWitness({witness,witnessHash,minute,day,site,direction:d?.direction,item:d?.item,units:d?.units},p,proof))
  throw Error('Actual currently accessible original pocket and fresh individual material witness required');
 const {bag,pockets}=snapshot(s,p),before=structuredClone(bag),stock=pockets[space.pocketId]||{},
  pocketBefore=structuredClone(stock),m=pocketMovement(bag,stock,proof,d.item,d.direction,d.units);
 if(!m)throw Error('Actual held or stored physical items and finite pocket space required');
 applyPocket(bag,stock,d.item,m);
 const source={origin:ORIGIN,kind:'pocket-transfer',actorId:p.actorId,identityOriginHash:p.originHash,
  day,minute,site,witness:structuredClone(witness),witnessHash,pocketId:proof.id,pocketSeal:space.sourceSeal,
  direction:d.direction,item:d.item,units:d.units,items:{[d.item]:d.units},before,after:bag,
  pocketBefore,pocketAfter:stock,movement:m,noItemCreation:true};
 const seal=hash(source);r.rows.push({source,seal});return seal;
}
function pocketTransferProof(s,p,seal,pocketSeal,witnessHash,minute){
 if(!verify(s,p))return false;
 const q=p.originalMaterialCustody?.rows.find(x=>x.seal===seal)?.source;
 return !!q&&q.kind==='pocket-transfer'&&q.pocketSeal===pocketSeal&&
  q.witnessHash===witnessHash&&q.minute===minute;
}
// Ordinary inscription of an already learned form and a witnessed agreed
// handoff require no second consent check or new magical progression roll.
function manuscriptAction(s,{actorId,witnessIndex,...extra}={}){
 return Core.atomic(s,t=>{
  const w=Realm.peek(t),p=authorIdentity(t,actorId),
   minute=t.world.minutes,day=Math.floor(minute/1440),site=t.world.location,
   witness=Number.isInteger(witnessIndex)?structuredClone(t.log?.[witnessIndex]):null,d=witness?.details,
   present=p&&!p.playerAuthor&&Presence.resolve(w,actorId,site,day,minute%1440),shift=present?.presence,
   pc=playerId(t),body=p&&t.table?.combatants?.[p.playerAuthor?'player':'npc_'+p.id];
  const isWrite=d?.origin===MANUSCRIPT_WRITE;
  if(t.mechanicsVersion!==2||Object.keys(extra).length||!p||!pc||(!p.playerAuthor&&!People.verify(w,p))||
   t.battle||t.encounter||t.table?.activeTacticalPursuit||t.table?.combatants?.player?.status!=='ok'||
   ![MANUSCRIPT_WRITE,MANUSCRIPT_TRANSFER].includes(d?.origin)||
   witness.type!=='story'||witness.day!==day+1||witness.time!==E.clock({world:{minutes:minute}})||
   d.actorId!==actorId||d.location!==site||
   (isWrite&&(!witnessValid({witness,witnessHash:hash(witness),day,minute,site},p)||
    (p.playerAuthor?(!body||body.status!=='ok'||body.wounds?.some(n=>n>0)||
     t.player.conditions?.length||t.player.stamina!==body.stamina):
     (p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||!shift||
      !t.chatRuntime?.scene?.includes(p.name)||p.fatigue>85||
      U.currentNpcWoundCondition(t,actorId)?.workAndOrdinaryPracticeBlocked)))))
   throw Error('Actual current consenting manuscript author or owner and physical scene required');
  const prev=snapshot(t,p),r=p.originalMaterialCustody||{origin:ORIGIN,rows:[]},
   witnessHash=hash(witness),prior=r.rows.at(-1)?.source,before=prev.bag,after=structuredClone(before),
   writing=d.origin===MANUSCRIPT_WRITE,elapsed=writing?MANUSCRIPT_MINUTES:TRANSFER_MINUTES;
  if(r.rows.length>=960||r.rows.some(x=>x.source.witnessHash===witnessHash)||
   minute<(prior?.finishedMinute??(prior?.kind==='offer'||prior?.kind==='pocket-transfer'?prior.minute+5:prior?.minute??0))||
   (writing&&!p.playerAuthor&&!Presence.historicalEmergentShift(p,shift,site,minute+elapsed)))
   throw Error('Fresh original manuscript operation within actual availability required');
  const assetBefore=writing?null:prev.manuscripts[d.manuscriptId];
  if(!writing&&(!assetBefore||assetBefore.ownerId!==d.fromId))
   throw Error('Only the current actual manuscript owner may transfer the object');
  const participants=writing?null:liveTransferPeople(t,d,witness,minute,site);
  if(d.decision==='declined')return {accepted:false,transferred:false,created:false,noAutomaticLearning:true};
  if(writing&&d.kinArchive!==undefined)throw Error('Family preservation requires actual voluntary transfer of an already written page');
  if(!writing&&d.kinArchive!==undefined)Kin().designate(t,assetBefore,d,minute+elapsed,true);
  const q={origin:ORIGIN,kind:writing?'manuscript-write':'manuscript-transfer',actorId,identityOriginHash:p.originHash,
   day,minute,site,witness,witnessHash,...(writing?(p.playerAuthor?{}:{shift:structuredClone(shift)}):{participants}),items:writing?{marsh_reed:1}:{},before,after,finishedMinute:minute+elapsed};
  if(writing){
   if((!p.playerAuthor&&(stockCount(before,'marsh_reed')<1||!body?.npcOrigin))||!body||body.status!=='ok'||!int(body.stamina,1,100000))
    throw Error('Actual author-owned reed and sufficient bodily energy required');
   if(p.playerAuthor){
    const plan=U.planItems(t,{marsh_reed:-1});q.playerBefore=plan.entries[0].before;q.playerAfter=plan.entries[0].after;
    U.applyItems(t,plan);
   }else if(--after.marsh_reed===0)delete after.marsh_reed;
   q.manuscriptId='technique_manuscript_'+hash({actorId,witnessHash}).slice(0,24);
   q.bodySeal=p.playerAuthor?p.originHash:body.npcOrigin.seal;q.staminaBefore=body.stamina;q.staminaAfter=body.stamina-1;
   body.stamina=q.staminaAfter;if(p.playerAuthor)t.player.stamina=body.stamina;
  }else{
   q.manuscriptId=assetBefore.id;q.originalCreationSeal=assetBefore.creationSeal;
  }
  r.rows.push({source:q,seal:hash(q)});
  if(p.playerAuthor)t.player.originalMaterialCustody=r;else p.originalMaterialCustody=r;
  // Validate the completed inscription before any world tick can consult
  // the new custody record. The actual clock is advanced exactly once.
  E.advance(t,elapsed);World.finalizeTime(t,minute);
  const actual=authorIdentity(t,actorId),verified=actual&&replay(t,actual),asset=verified?.manuscripts[q.manuscriptId];
  if(!asset)throw Error('Original manuscript ownership or learned source failed replay');
  const owned=asset.ownerId===pc;
  Core.event(t,'story',writing?p.name+' completes one physical written technique page.':'The present owners complete the agreed physical manuscript handoff.',
   {actorId,manuscriptId:asset.id,created:writing,transferred:!writing,playerNowOwns:owned,noAutomaticLearning:true});
  return {accepted:true,created:writing,transferred:!writing,manuscriptId:asset.id,playerNowOwns:owned,
   ...(owned?{techniqueId:asset.techniqueId,variationMode:asset.variationMode,...(asset.composition?{composition:asset.composition}:{}),page:asset.page,...(asset.kinArchive?{familyPreserved:true}:{})}:{}),
   elapsedMinutes:elapsed,noAutomaticLearning:true,noNewTechniqueOrRank:true};
 });
}
function manuscriptGuidance(s,id,mode,minute,reply,retainedShift){
 if(reply?.details?.medium==='supervised-archive')return supervisedArchiveGuidance(s,id,mode,minute,reply,retainedShift);
 const d=reply?.details,pc=playerId(s),w=Realm.peek(s),
  p=typeof d?.teacherId==='string'&&/^emergent:person_[0-9]+$/.test(d.teacherId)?w?.emergentPeople?.people?.[d.teacherId.slice(9)]:null;
 if(s.mechanicsVersion!==2||!pc||!p||!int(minute,0,s.world.minutes)||reply.type!=='story'||
  reply.day!==E.day({world:{minutes:minute}})||reply.time!==E.clock({world:{minutes:minute}})||
  d.origin!==MANUSCRIPT_READ||d.medium!=='owned-manuscript'||d.learnerId!==pc||
  d.techniqueId!==id||(d.variationMode??null)!==(mode??null)||
  !prose(reply.text)||!prose(d.actualReading)||d.noAutomaticLearningOrRedistribution!==true)
  throw Error('Actual owned manuscript reading of the exact method required');
 const a=replay(s,p,minute,true)?.manuscripts[d.manuscriptId];
 if(!a||a.ownerId!==pc||!a.lastTransferSeal||a.techniqueId!==id||a.variationMode!==(mode??null)||
  a.creationSeal!==d.originalCreationSeal)
  throw Error('The actual manuscript was not owned by this learner at the reading');
 const recognition=a.kinArchive?Kin().recognition(s,a,pc,minute):null;
 return {teacherId:p.actorId,teacherOriginHash:p.originHash,techniqueId:id,variationMode:mode??null,
  learnedSourceHash:a.learnedSourceHash,learnedAtMinute:a.learnedAtMinute,...(a.composition?{composition:structuredClone(a.composition)}:{}),medium:'owned-manuscript',
  manuscriptId:a.id,creationSeal:a.creationSeal,transferSeal:a.lastTransferSeal,
  reply:structuredClone(reply),replyHash:hash(reply),bonus:1+(recognition?.modifier??0),noAutomaticLearning:true,noRankOrInheritanceByName:true,...(recognition?{kinRecognition:recognition}:{})};
}
// A custodial reading is not a transfer, copy, or personally learned
// teacher demonstration. Only the exact original page may inform the
// existing learner's paid attempt.
function supervisedArchiveGuidance(s,id,mode,minute,reply,retainedShift){
 const d=reply.details,pc=playerId(s),w=Realm.peek(s),author=manuscriptPerson(s,d.teacherId),custodian=manuscriptPerson(s,d.custodianId);
 if(s.mechanicsVersion!==2||!pc||!author||!custodian||!int(minute,0,s.world.minutes)||
  reply.type!=='story'||reply.day!==E.day({world:{minutes:minute}})||reply.time!==E.clock({world:{minutes:minute}})||
  d.origin!==MANUSCRIPT_READ||d.learnerId!==pc||d.techniqueId!==id||(d.variationMode??null)!==(mode??null)||
  d.decision!=='accepted'||d.permissionForThisReading!==true||d.noAutomaticLearningOrRedistribution!==true||
  !prose(reply.text)||!reply.text.includes(custodian.name)||!prose(d.actualReading)||!prose(d.independentCustodianReply)||
  !E.LOCATIONS[d.location])
  throw Error('Actual voluntarily permitted supervised archive reading required');
 const shift=retainedShift??Presence.resolve(w,custodian.actorId,d.location,Math.floor(minute/1440),minute%1440)?.presence;
 if(!shift||!Presence.historicalEmergentShift(custodian,shift,d.location,minute)||
  retainedShift===undefined&&(d.location!==s.world.location||custodian.status!=='active'||custodian.fatigue>85||
   U.currentNpcWoundCondition(s,custodian.actorId)?.workAndOrdinaryPracticeBlocked))
  throw Error('Actual current archive custodian must be present and available');
 const a=replay(s,author,minute,true)?.manuscripts[d.manuscriptId];
 if(!a?.kinArchive||a.ownerId!==custodian.actorId||!a.lastTransferSeal||a.techniqueId!==id||a.variationMode!==(mode??null)||a.creationSeal!==d.originalCreationSeal)
  throw Error('Actual current archive custodian does not hold this exact preserved page');
 const supervision={custodianId:custodian.actorId,custodianOriginHash:custodian.originHash,shift:structuredClone(shift),replyHash:hash(reply)};
 const recognition=Kin().recognition(s,a,pc,minute,supervision);
 return {teacherId:author.actorId,teacherOriginHash:author.originHash,techniqueId:id,variationMode:mode??null,
  learnedSourceHash:a.learnedSourceHash,learnedAtMinute:a.learnedAtMinute,...(a.composition?{composition:structuredClone(a.composition)}:{}),
  medium:'supervised-archive',manuscriptId:a.id,creationSeal:a.creationSeal,transferSeal:a.lastTransferSeal,
  supervision,shift:structuredClone(shift),reply:structuredClone(reply),replyHash:hash(reply),
  bonus:1+(recognition?.modifier??0),noAutomaticLearning:true,noRankOrInheritanceByName:true,...(recognition?{kinRecognition:recognition}:{})};
}
// Internal possession lookup for later independent study; no public
// inventory or private recipient knowledge is disclosed by this helper.
function ownedManuscript(s,authorId,ownerId,id,minute=s.world.minutes){
 const author=authorIdentity(s,authorId);
 if(!author||ownerId!==playerId(s)&&!manuscriptPerson(s,ownerId))return null;
 const a=replay(s,author,minute)?.manuscripts[id];
 return a?.ownerId===ownerId?structuredClone(a):null;
}
// Historical method acquisition must stop before future reciprocal pages.
function historicalOwnedManuscript(s,authorId,ownerId,id,minute){
 const author=authorIdentity(s,authorId);
 if(!author||ownerId!==playerId(s)&&!manuscriptPerson(s,ownerId))return null;
 const a=replay(s,author,minute,true)?.manuscripts[id];
 return a?.ownerId===ownerId?structuredClone(a):null;
}
// Study only uses an exact page already physically acquired before the
// chosen daily practice. No scan of unrelated power histories: first
// filter by a real earlier transfer to this learner, then replay its owner.
function* independentStudyOptions(s,p,id,mode,minute,claimed){
 if(s.mechanicsVersion!==2||!int(minute,0,s.world.minutes)||!p?.actorId)return;
 if(claimed!==undefined&&(!claimed||typeof claimed.authorId!=='string'||
  (claimed.authorId!==playerId(s)&&!/^emergent:person_[0-9]+$/.test(claimed.authorId))))return;
 const people=Realm.peek(s)?.emergentPeople?.people||{};
 const authors=claimed?[authorIdentity(s,claimed.authorId)]:[
  ...Object.values(people),...(s.player?.originalMaterialCustody?[playerAuthor(s)]:[])];
 for(const author of authors){
  if(!author||author.actorId===p.actorId||!author.originalMaterialCustody?.rows)continue;
  const rows=author.originalMaterialCustody.rows;
  const possible=rows.some(x=>x.source?.kind==='manuscript-transfer'&&x.source.finishedMinute<=minute&&
   x.source.witness?.details?.toId===p.actorId&&(!claimed||x.source.manuscriptId===claimed.manuscriptId));
  if(!possible)continue;
  const actual=replay(s,author,minute,true);
  if(!actual)continue;
  const assets=Object.values(actual.manuscripts).filter(a=>a.ownerId===p.actorId&&a.lastTransferSeal&&
   a.techniqueId===id&&a.variationMode===(mode??null)&&a.createdMinute<minute&&
   (!claimed||a.id===claimed.manuscriptId));
  for(const a of assets){
   const recognition=a.kinArchive?Kin().recognition(s,a,p.actorId,minute):null;
   const proof={authorId:author.actorId,authorOriginHash:author.originHash,manuscriptId:a.id,
    creationSeal:a.creationSeal,transferSeal:a.lastTransferSeal,learnedSourceHash:a.learnedSourceHash,
    techniqueId:id,variationMode:mode??null,...(a.composition?{composition:structuredClone(a.composition)}:{}),bonus:1+(recognition?.modifier??0),...(recognition?{kinRecognition:recognition}:{})};
   if(!claimed||eq(proof,claimed))yield proof;
  }
 }
 return;
}
// Legacy single-page callers and exact historical verification retain the first matching proof.
function independentStudyGuidance(s,p,id,mode,minute,claimed){
 return independentStudyOptions(s,p,id,mode,minute,claimed).next().value??null;
}
function manuscriptStatus(s,{authorId,...extra}={}){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||typeof authorId!=='string'||
  (authorId!==playerId(s)&&!/^emergent:person_[0-9]+$/.test(authorId)))
  throw Error('An original witnessed manuscript author identity is required');
 const p=authorIdentity(s,authorId),pc=playerId(s);
 if(!p||!pc)return {ownedManuscripts:[]};
 const actual=replay(s,p);
 if(!actual)throw Error('Original manuscript custody source altered');
 return {ownedManuscripts:Object.values(actual.manuscripts).filter(x=>x.ownerId===pc&&(p.playerAuthor||x.lastTransferSeal))
  .map(x=>({id:x.id,authorId,authorName:x.authorName,techniqueId:x.techniqueId,variationMode:x.variationMode,
   page:x.page,creationSeal:x.creationSeal,...(x.composition?{composition:structuredClone(x.composition)}:{}),...(x.kinArchive?{familyPreserved:true}:{}),noAutomaticLearning:true}))};
}
module.exports={ORIGIN,OFFER,POCKET_TRANSFER,MANUSCRIPT_WRITE,MANUSCRIPT_TRANSFER,MANUSCRIPT_READ,
 manuscriptAction,manuscriptGuidance,manuscriptStatus,ownedManuscript,historicalOwnedManuscript,learnedManuscript,independentStudyOptions,independentStudyGuidance,verify,held,offer,canConsume,consume,debitProof,
 pocketContents,canMovePocket,movePocket,pocketTransferProof};
