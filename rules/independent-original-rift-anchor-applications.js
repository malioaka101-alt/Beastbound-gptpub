'use strict';
// Reuse the original earned Anchor II and original Sense law. Witnessed
// active use is a personal decision, not a new stage or practice currency.
const E=require('../engine'),Core=require('./core'),Combat=require('./combat'),
 Health=require('./unified'),World=require('./world'),Anchor=require('./independent-original-rift-exterior-anchor-two'),
 Law=require('./rift-shared-original-exterior-sense'),Early=require('./independent-original-discipline-preparation'),
 Realm=require('../world/simulation'),People=require('../world/emergent-people'),Lives=require('../world/independent-person-lives'),
 Presence=require('../world/person-presence'),Skills=require('./independent-candidate-skills');
const ORIGIN='candidate-independent-earned-rift-anchor-application-v1',WITNESS='gm-witnessed-individual-local-rift-anchor-use-v1',
 hash=Law.digest,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),int=(x,a=0,b=1000000000)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
function base(s,p){
 const r=p?.originalRiftExteriorAnchor,win=r?.attempts?.find(x=>x.source.completedAfter);
 return r?.completed&&win&&r.anchor?.location==='ruins'&&Anchor.verify(s,p)?{seal:win.seal,end:win.source.startMinute+win.source.actualMinutes}:null;
}
function witnessValid(p,q){
 const w=q.witness,d=w?.details;
 return w?.type==='story'&&typeof w.text==='string'&&w.text.includes(p.name)&&w.day===q.day+1&&w.time===E.clock({world:{minutes:q.minute}})&&
 d?.origin===WITNESS&&d.actorId===p.actorId&&d.location==='ruins'&&d.kind===q.kind&&d.privateToGM===true&&d.noVaultOrPortal===true;
}
const duration=k=>k==='orient'?Law.ORIENTATION_MINUTES:Law.READ_MINUTES,
 cost=k=>k==='orient'?Law.ORIENTATION_STAMINA:Law.STAMINA_COST;
function support(token,q){return token&&token.completedMinute<=q.minute&&q.minute<=token.completedMinute+Law.ORIENTATION_LIFETIME&&token.sampleHash===q.sampleHash?token.seal:null;}
function spec(p,q,token){
 const ref=q.kind==='sense'?support(token,q):null;
 return {ref,modifier:Math.floor((p.mechanicalFoundation.baselineAttributes.int-10)/2)+2*q.candidateSkillRank+(ref?Law.ORIENTATION_BONUS:0),dc:q.kind==='orient'?Law.orientationDC(q.pressure):Law.dc(q.pressure)};
}
function replay(s,p){
 const rows=p?.originalRiftExteriorAnchor?.applications;
 if(rows===undefined)return {token:null,last:0,readings:[]};
 const b=base(s,p),body=s.table?.combatants?.['npc_'+p.id],w=Realm.peek(s);
 if(s.mechanicsVersion!==2||!b||!body?.npcOrigin?.seal||!Array.isArray(rows)||!rows.length||rows.length>480)return null;
 const timeline=Skills.timeline(p),seen=new Set(),readings=[];let token=null,last=b.end;
 for(const row of rows){
  const q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==ORIGIN||q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||
   q.foundationSeal!==p.mechanicalFoundation.seal||q.combatSeal!==body.npcOrigin.seal||q.anchorSeal!==b.seal||
   !['orient','sense'].includes(q.kind)||q.site!=='ruins'||!int(q.minute,last,s.world.minutes)||q.day!==Math.floor(q.minute/1440)||
   q.minute+q.actualMinutes>s.world.minutes||!Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||!witnessValid(p,q)||
   q.witnessHash!==hash(q.witness)||seen.has(q.witnessHash)||q.pressure?.day!==q.day||q.pressure.worldSeed!==w.worldSeed||q.sampleHash!==hash(q.pressure)||
   q.candidateSkillRank!==timeline.before('arcana',q.minute).rank||q.personality!==p.personality||!int(q.fatigue,0,100)||
   q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||!int(q.rngBefore,1,4294967295)||!int(q.staminaBefore,cost(q.kind))||
   !int(q.maxBefore,q.staminaBefore)||q.maxAfter!==q.maxBefore||!eq(q.woundsBefore,[0,0,0]))return null;
  if(p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayDuring(p,q.minute,q.minute+q.actualMinutes))return null;
  const rng={rngState:q.rngBefore},sp=spec(p,q,token),choice=Core.die(rng,100),accepted=choice<=q.chance,
   check=accepted?Core.resolvedCheck(Core.die(rng,20),sp.modifier,sp.dc,q.kind==='orient'):null;
  const spent=accepted?cost(q.kind):0,injury=check?.degree==='severe failure';
  if(q.choice!==choice||q.accepted!==accepted||!eq(q.check,check)||q.rngAfter!==rng.rngState||
   q.supportSeal!==(accepted?sp.ref:null)||q.actualMinutes!==(accepted?duration(q.kind):5)||
   q.staminaSpent!==spent||q.staminaAfter!==q.staminaBefore-spent||!eq(q.woundsAfter,injury?[1,0,0]:[0,0,0])||
   q.observation!==(accepted&&q.kind==='sense'?Law.observation(q.pressure,check.success):null))return null;
  last=q.minute+q.actualMinutes;seen.add(q.witnessHash);
  if(accepted&&q.kind==='orient')token=check.success?{seal:row.seal,completedMinute:last,sampleHash:q.sampleHash}:null;
  if(accepted&&q.kind==='sense'){if(sp.ref)token=null;readings.push({completedMinute:last,success:check.success,observation:q.observation,sourceSeal:row.seal});}
 }
 return {token,last,readings};
}
function verify(s,p){try{return replay(s,p)!==null;}catch{return false;}}
function work(s,{actorId,witnessIndex,...extra}={},kind){
 if(s.mechanicsVersion!==2||Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||!int(witnessIndex,0,s.log.length-1))throw Error('Isolated candidate individual and fresh original local observation required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],body=s.table?.combatants?.['npc_'+p?.id],life=w?.independentPersonLives?.people?.[p?.id],
 minute=s.world.minutes,day=Math.floor(minute/1440),present=p&&Presence.resolve(w,actorId,'ruins',day,minute%1440);
 if(!p||!People.verify(w,p)||!life||!Lives.verifyEntry(w,life)||p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  s.world.location!=='ruins'||s.world.planeId&&s.world.planeId!=='mortal'||!present?.presence||!Health.currentNpcWoundCondition(s,actorId)||
  body?.npcOrigin?.actorId!==actorId||body.status!=='ok'||body.wounds.some(x=>x!==0)||body.stamina<cost(kind)||s.battle||s.encounter)
  throw Error('Actual present uninjured independent exterior practitioner required');
 const b=base(s,p),state=b&&replay(s,p),timeline=Skills.timeline(p);
 if(!state||minute<b.end||minute<state.last||!Skills.verifySources(s,p)||!timeline.available(minute,minute+duration(kind))||
  p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayDuring(p,minute,minute+duration(kind)))
  throw Error('Verified earned Anchor and unoccupied mortal-plane interval required');
 const rows=p.originalRiftExteriorAnchor.applications||[],witness=structuredClone(s.log[witnessIndex]),pressure=Law.snapshot(w,day),
 q={origin:ORIGIN,kind,actorId,identityOriginHash:p.originHash,foundationSeal:p.mechanicalFoundation.seal,combatSeal:body.npcOrigin.seal,
 anchorSeal:b.seal,site:'ruins',minute,day,shift:structuredClone(present.presence),witness,witnessHash:hash(witness),pressure,sampleHash:hash(pressure),
 candidateSkillRank:timeline.before('arcana',minute).rank,personality:p.personality,fatigue:p.fatigue,chance:Early.chance(p),rngBefore:p.rngState,staminaBefore:body.stamina,maxBefore:body.maxStamina,woundsBefore:[...body.wounds]};
 if(rows.length>=480||rows.some(x=>x.source.witnessHash===q.witnessHash)||!witnessValid(p,q))throw Error('Fresh witnessed independent personal spatial use required');
 const sp=spec(p,q,state.token),choice=Core.die(p,100),accepted=choice<=q.chance;
 let check=null;
 if(accepted){
  const resolved=Core.check(s,{modifier:sp.modifier,dc:sp.dc,risky:kind==='orient',privateDisplay:true,independentRngOwner:p,label:'Independent exterior Rift '+kind});
  check=Core.resolvedCheck(resolved.roll,sp.modifier,sp.dc,kind==='orient');
  body.stamina-=cost(kind);if(check.degree==='severe failure')Combat.harm(s,body,2);
 }
 Object.assign(q,{choice,accepted,check,rngAfter:p.rngState,supportSeal:accepted?sp.ref:null,actualMinutes:accepted?duration(kind):5,staminaSpent:accepted?cost(kind):0,staminaAfter:body.stamina,maxAfter:body.maxStamina,woundsAfter:[...body.wounds],observation:accepted&&kind==='sense'?Law.observation(pressure,check.success):null});
 rows.push({source:q,seal:hash(q)});p.originalRiftExteriorAnchor.applications=rows;
 E.advance(s,q.actualMinutes);World.finalizeTime(s,minute);
 if(!verify(s,p))throw Error('Original independent active Rift application failed replay');
 return {actorId,independentlyAccepted:accepted,success:!!check?.success,elapsedMinutes:q.actualMinutes,privateToGM:true,noVaultOrPortal:true};
}
function privateStatus(s,p){
 const state=replay(s,p);if(!state)throw Error('Independent active Rift evidence altered');
 const now=s.world.minutes,token=state.token;
 let ready=false;try{ready=!!support(token,{minute:now,sampleHash:hash(Law.snapshot(Realm.peek(s),Math.floor(now/1440)))})&&!(p.originalRiftRealmJourney&&require('./independent-original-rift-realm-walking').awayAt(p,now));}catch{}
 return {privateToGM:true,orientationReady:ready,completedReadings:state.readings,noVaultOrPortal:true};
}
module.exports={ORIGIN,WITNESS,verify,privateStatus,orient:(s,p)=>Core.atomic(s,t=>work(t,p,'orient')),sense:(s,p)=>Core.atomic(s,t=>work(t,p,'sense'))};
