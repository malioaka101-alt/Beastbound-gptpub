'use strict';
// One original local footing check; exactly one earned bodily support,
// the existing +1 / 1 Stamina rule, and the individual's own choice/die.
// This is not a travel award, blanket resistance or additional rank.
const E=require('../engine'),C=require('./core'),Scene=require('./scene-check'),
 W=require('./world'),Realm=require('../world/simulation'),People=require('../world/emergent-people'),
 Presence=require('../world/person-presence'),Early=require('./independent-original-discipline-preparation'),
 Body=require('./independent-original-body-living-physiques'),Origin=require('./independent-original-origin-integration'),
 hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 int=(x,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isInteger(x)&&x>=a&&x<=b,
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
const SOURCE='source-earned-independent-original-physical-footing-v1';
function proof(s,p,q){
 return q.kind==='body'?Body.footingProof(s,p,q.cycle,q.tissueId,q.minute):
  q.kind==='origin'?Origin.footingProof(s,p,q.sourceId,q.minute):null;
}
function witnessValid(p,q){
 const w=q.witness,d=w?.details;
 return w?.type==='story'&&prose(w.text)&&w.day===Math.floor(q.minute/1440)+1&&
  w.time===E.clock({world:{minutes:q.minute}})&&d?.actorId===p.actorId&&d.location===q.site&&
  d.origin===(q.kind==='body'?require('./body-living-physiques').TISSUE_FOOTING:require('./beast-origin-integration').USE)&&
  d.method==='footing'&&prose(d.actualFootingObstacle)&&prose(d.independentFailureLimit)&&
  (q.kind==='body'?d.cycle===q.cycle&&d.tissueId===q.tissueId&&prose(d.observedMechanicalRole)&&prose(d.failureCountertest):
   d.sourceId===q.sourceId&&prose(d.observedFunction));
}
function spec(s,p,site){
 const {loc,dc,task,source}=Scene.localSource({...s,world:{...s.world,location:site}},'footing');
 return {biome:loc.biome,source,dc,minutes:task.minutes,modifier:Math.floor((p.mechanicalFoundation.baselineAttributes.dex-10)/2)+1,
  support:1,staminaCost:1};
}
function checkFrom(rng,sp){
 const roll=C.die(rng,20),naturalBonus=C.naturalAdjustment(roll),total=roll+sp.modifier+naturalBonus,
  margin=total-sp.dc,degree=C.degree(margin,false);
 return {dice:[roll],roll,modifier:sp.modifier,dc:sp.dc,total,margin,degree,success:margin>=0,progress:C.progress(degree),naturalBonus};
}
function verify(s,p){
 const rows=p.originalPhysicalFooting;if(rows===undefined)return true;
 if(!Array.isArray(rows)||rows.length>480)return false;
 let end=-1;const used=new Set(),b=s.table?.combatants?.['npc_'+p.id];
 try{
 for(const row of rows){
  const q=row?.source;
  if(!q||row.seal!==hash(q)||q.origin!==SOURCE||q.actorId!==p.actorId||
   q.identityOriginHash!==p.originHash||!b?.npcOrigin||q.combatSeal!==b.npcOrigin.seal||
   !int(q.minute,end+1,s.world.minutes)||!witnessValid(p,q)||q.witnessHash!==hash(q.witness)||
   used.has(q.witnessHash)||!Presence.historicalEmergentShift(p,q.shift,q.site,q.minute)||
   !int(q.rngBefore,1,0xffffffff)||q.personality!==p.personality||!int(q.fatigue,0,100)||
   q.chance!==Early.chance({personality:q.personality,fatigue:q.fatigue})||
   !int(q.staminaBefore,1)||!int(q.staminaAfter)||
   !['body','origin'].includes(q.kind)||!q.proof||!eq(q.proof,proof(s,p,q)))return false;
  const sp=spec(s,p,q.site),rng={rngState:q.rngBefore};
  if(!eq(sp,q.law)||C.die(rng,100)!==q.choice||q.accepted!==(q.choice<=q.chance))return false;
  const check=q.accepted?checkFrom(rng,sp):null,spent=q.accepted?sp.staminaCost:0;
  if(!eq(q.check,check)||q.rngAfter!==rng.rngState||q.staminaAfter!==q.staminaBefore-spent||
   q.elapsedMinutes!==(q.accepted?sp.minutes:0)||q.minute+q.elapsedMinutes>s.world.minutes)return false;
  used.add(q.witnessHash);end=q.minute+q.elapsedMinutes;
 }
 return true;
 }catch{return false;}
}
function attempt(s,{actorId,witnessIndex,cycle,tissueId,sourceId,...extra}={},kind){
 if(Object.keys(extra).length||typeof actorId!=='string'||!/^emergent:person_[0-9]+$/.test(actorId)||
  !int(witnessIndex,0,(s.log?.length||0)-1)||
  (kind==='body'?(!int(cycle,5,7)||typeof tissueId!=='string'||sourceId!==undefined):
   kind!=='origin'||typeof sourceId!=='string'||cycle!==undefined||tissueId!==undefined))
  throw Error('Actual original independently witnessed physical footing source required');
 const w=Realm.peek(s),p=w?.emergentPeople?.people?.[actorId.slice(9)],b=s.table?.combatants?.['npc_'+p?.id],
  minute=s.world.minutes,site=s.world.location,present=p&&Presence.resolve(w,actorId,site,Math.floor(minute/1440),minute%1440),
  witness=structuredClone(s.log[witnessIndex]);
 if(!p||!People.verify(w,p)||p.status!=='active'||p.ageBand!=='adult, exact birthday not established'||
  !present?.presence||b?.npcOrigin?.actorId!==actorId||b.status!=='ok'||b.stamina<1||
  require('./unified').currentNpcWoundCondition(s,actorId)?.workAndOrdinaryPracticeBlocked||
  s.battle||s.encounter||!verify(s,p))throw Error('Actual present fit independent individual and original body required');
 const rows=p.originalPhysicalFooting||[],q={origin:SOURCE,kind,actorId,identityOriginHash:p.originHash,
  combatSeal:b.npcOrigin.seal,minute,site,shift:structuredClone(present.presence),witness,witnessHash:hash(witness),
  ...(kind==='body'?{cycle,tissueId}:{sourceId})};
 q.proof=proof(s,p,q);q.law=spec(s,p,site);
 if(!q.proof||!witnessValid(p,q)||rows.length>=480||
  rows.some(x=>x.source.witnessHash===q.witnessHash||x.source.minute+x.source.elapsedMinutes>=minute)||
  minute%1440+q.law.minutes>1440)throw Error('Fresh original footage, earned healthy expression and unused action required');
 q.rngBefore=p.rngState;q.personality=p.personality;q.fatigue=p.fatigue;
 q.chance=Early.chance(p);q.choice=C.die(p,100);q.accepted=q.choice<=q.chance;
 q.staminaBefore=b.stamina;q.check=null;
 if(q.accepted){
  q.check=C.check(s,{modifier:q.law.modifier,dc:q.law.dc,risky:false,independentRngOwner:p,
   privateDisplay:true,label:p.name+' original supported footing'});
  b.stamina-=q.law.staminaCost;
 }
 q.staminaAfter=b.stamina;q.rngAfter=p.rngState;q.elapsedMinutes=q.accepted?q.law.minutes:0;
 rows.push({source:q,seal:hash(q)});p.originalPhysicalFooting=rows;
 if(q.elapsedMinutes){E.advance(s,q.elapsedMinutes);W.finalizeTime(s,minute);}
 if(!verify(s,p))throw Error('Original independent physical footing failed replay');
 return {actorId,independentlyAccepted:q.accepted,cleared:!!q.check?.success,elapsedMinutes:q.elapsedMinutes,
  noAutomaticMovementResistanceOrStacking:true,privateToGM:true};
}
function privateStatus(s,p){
 if(!verify(s,p))throw Error('Original independent supported footing history altered');
 return (p.originalPhysicalFooting||[]).map(x=>({kind:x.source.kind,sourceHash:x.seal,
  accepted:x.source.accepted,cleared:!!x.source.check?.success,minute:x.source.minute}));
}
module.exports={SOURCE,spec,checkFrom,verify,attempt,privateStatus};
