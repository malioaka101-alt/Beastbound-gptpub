'use strict';
// Wound-track combat for private Beastbound turns. Input is a combatant record,
// not a replacement for the original campaign's HP/STAMINA schema.
const C=require('./core');
const W=require('./world');
const severities=['no effect','Strain','Light','Serious','Critical','Mortal'];
function severity(damage,toughness){
  C.int(damage,'damage',0,100000);C.int(toughness,'toughness',0,100000);
  return damage<toughness?1:Math.min(5,2+Math.floor((damage-toughness)/5));
}
function makeCombatant(p={}){
  if(typeof p.name!=='string'||!p.name.trim())throw Error('Combatant name required');
  const tough=C.int(p.toughness,'toughness',0,100),def=C.int(p.defense,'defense',1,100);
  const vigor=C.int(p.vigor??0,'vigor',-10,50),will=C.int(p.will??0,'will',-10,50);
  const maxStamina=C.int(p.stamina??6+2*vigor,'stamina',0,10000);
  const boxes=p.boxes||[3,2,1];
  if(!Array.isArray(boxes)||boxes.length!==3||boxes.some(x=>!Number.isInteger(x)||x<1||x>20))throw Error('Expected [Light,Serious,Critical] wound boxes');
  const sapience=p.sapience??null;
  if(sapience!==null)C.int(sapience,'sapience',0,5);
  return {
    name:p.name.slice(0,100),toughness:tough,defense:def,vigor,will,stamina:maxStamina,maxStamina,
    boxes:[...boxes],wounds:[0,0,0],offM:C.int(p.offM??0,'offM',0,10),durM:C.int(p.durM??0,'durM',0,10),
    sapience,moraleExempt:!!p.moraleExempt,moraleChecked:false,
    braceCost:C.int(p.braceCost??3,'brace cost',0,20),wpr:C.int(p.wpr??0,'wound penalty reduction',0,10),
    ward:p.ward?{steps:C.int(p.ward.steps,'ward steps',0,100),magnitude:C.int(p.ward.magnitude??0,'ward M',0,10)}:null,
    status:'ok',dyingRounds:null,conditions:[],reactionUsed:false,pressing:false
  };
}
function penalty(c){
  const [l,s,cr]=c.wounds;
  const rehabilitation=c.lingeringPenalty||0;
  C.int(rehabilitation,'witnessed post-critical recovery penalty',0,1);
  return Math.max(0,s+2*cr+(l>=c.boxes[0]?1:0)+rehabilitation-(c.wpr||0));
}
function harm(s,c,steps,{nonlethal=false,criticalContext=undefined,moraleContext=undefined,privateDisplay=false}={}){
  C.int(steps,'severity steps',0,100);
  if(steps===0)return {result:'no effect',status:c.status};
  // Isolated v2, actually cast First-Circle Ward: the existing original
  // three steps absorb the entire current hit, not a second HP pool.
  if(s.mechanicsVersion===2&&c.ward?.steps>0&&c.wardSource==='arcane_ward'){
   if(c.candidateWardExpiresAt?.kind!=='elapsed')throw Error('Original timed Arcane Ward required');
   const before=c.ward.steps;c.ward.steps=Math.max(0,before-steps);
   return {result:'Arcane Ward absorbed',status:c.status,
    ward:{absorbed:true,before,remaining:c.ward.steps,collapsed:c.ward.steps===0}};
  }
  if(steps>=7&&!nonlethal){c.status='dead';return {result:'killed outright',status:c.status};}
  if(steps===1){
    if(c.stamina>0){c.stamina--;return {result:'Strain',staminaLost:1,status:c.status};}
    steps=2;
  }
  let i=Math.min(5,steps)-2;
  while(i<3 && c.wounds[i]>=c.boxes[i])i++;
  if(i>=3){
    c.status=nonlethal?'knocked_out':'dying';
    c.dyingRounds=nonlethal?null:Math.max(1,3+c.vigor);
    return {result:nonlethal?'knocked out':'Mortal wound',status:c.status,dyingRounds:c.dyingRounds};
  }
  c.wounds[i]++;
  let result={result:`${severities[i+2]} wound`,status:c.status,wounds:[...c.wounds]};
  if(c.status==='ok' && c.wounds[2]>=c.boxes[2]){
    const save=C.check(s,{modifier:c.vigor-penalty(c),dc:14,label:`${c.name} critical Vigor save`,privateDisplay:!!c.npcOrigin||privateDisplay,difficultyContext:criticalContext});
    if(!save.success)c.status=nonlethal?'knocked_out':'incapacitated';
    result.criticalSave=save;
  }
  if(c.status==='ok'&&c.sapience!==null&&c.sapience<=2&&!c.moraleExempt&&!c.moraleChecked&&(c.wounds[1]>0||c.wounds[2]>0)){
    c.moraleChecked=true;
    const check=C.check(s,{modifier:c.will,dc:12,label:`${c.name} morale`,privateDisplay,difficultyContext:moraleContext});
    if(!check.success)c.status='fled';
    result.moraleSave=check;
  }
  result.status=c.status;
  return result;
}
// Candidate-only physiological endpoint. The tactical owner verifies the
// prospective source and chronological interval before invoking this law.
// Legacy newRound and all original wounds/recovery remain unchanged.
function completeCandidateMortal(s,c,{at,deadline}={}){
 const Q=require('./typed-quantity');
 if(s.mechanicsVersion!==2||c.status!=='dying'||at?.kind!=='elapsed'||deadline?.kind!=='elapsed'||
  Q.compare(at,deadline)!==0)throw Error('Actual candidate Mortal endpoint required');
 c.status='dead';c.dyingRounds=null;
 return {result:'death after untreated Mortal wound',status:c.status};
}
// One supported fictional arrest model; preserves the grave underlying
// injury in the original wound track, never restores consciousness.
function stabilizeCandidateMortal(s,c,{at,deadline,check}={}){
 const Q=require('./typed-quantity');
 if(s.mechanicsVersion!==2||c.status!=='dying'||at?.kind!=='elapsed'||deadline?.kind!=='elapsed'||
  Q.compare(at,deadline)>=0||check?.success!==true)throw Error('Actual timely successful candidate stabilisation required');
 c.wounds[2]=Math.max(1,c.wounds[2]);c.status='incapacitated';c.dyingRounds=null;
 return {result:'Mortal deterioration arrested; Critical injury remains',status:c.status,wounds:[...c.wounds]};
}
function register(s,{id,...p}){
  if(typeof id!=='string'||!/^[a-z][\w-]{1,50}$/.test(id))throw Error('Invalid combatant id');
  const c=(s.table ||= {}).combatants ||= {};
  if(c[id])throw Error('Combatant already registered');
  c[id]=makeCombatant(p);
  return {id,registered:true,status:c[id].status};
}
function get(s,id){const c=s.table?.combatants?.[id];if(!c)throw Error('Combatant not found');return c;}
// Shared original confirmed-contact consequence, independent of actor role.
// Callers must already own the actual attack roll, feasibility, resistance,
// resource expenditure and reaction permissions. This is not a rule route,
// a new attack roll or a technique/participation grant.
function confirmedContact(s,c,{kept,total,defense,damage,offM,aspect,charge,calledShot,brace,nonlethal}){
  const margin=Math.max(0,total-defense);
  const damageTotal=damage+margin+(charge?2:0);
  const durability=Math.max(0,c.durM-(calledShot?2:0));
  const hasWard=!!c.ward&&c.ward.steps>0;
  const effectiveDurability=Math.max(durability,hasWard?c.ward.magnitude:0);
  let steps=severity(damageTotal,c.toughness+aspect.toughness)+offM-effectiveDurability+(kept===20?1:0)-(nonlethal?1:0);
  let ward=null,braced=false,wound=null;
  if(hasWard&&steps>0){
    c.ward.steps=Math.max(0,c.ward.steps-steps);
    ward={absorbed:true,remaining:c.ward.steps,collapsed:c.ward.steps===0};
    steps=0; // exhausting a Ward still absorbs the final whole hit
  }
  if(steps>=2 && !c.reactionUsed && c.stamina>=c.braceCost && (brace===true||brace==='auto'&&steps>=3)){
    c.reactionUsed=true;c.stamina-=c.braceCost;steps--;braced=true;
  }
  wound=harm(s,c,Math.max(0,steps),{nonlethal});
  return {margin,damageTotal,severity:Math.max(0,steps),ward,braced,wound,status:c.status};
}
function attackResolved(s,{targetId,attackerId,modifier,damage,offM=0,adv=0,flank=false,press=false,charge=false,calledShot=false,activeDefense=false,coverBonus=0,brace='auto',nonlethal=false,castingDC=null,manaCost=null,arena=false,independentSparkChoice=null,independentQiChoice=null,independentPairBeast=null,difficultyContext=undefined}={},personalCandidate=null,deferCandidate=false,fieldCast=false,playerPayment=null){
  if(arena)throw Error('Arena wards not ported yet: use non-arena combat only');
  const c=get(s,targetId),att=attackerId?get(s,attackerId):null;
  // The wound model calculates private human attributes internally, but
  // observing a stranger struck is not permission to learn their Defense,
  // Toughness, stamina or precise wound boxes from a public combat event.
  const privateHumanTarget=typeof targetId==='string'&&
   targetId.startsWith('npc_')&&!!c.npcOrigin;
  const privateHumanAttacker=typeof attackerId==='string'&&
   attackerId.startsWith('npc_')&&!!att?.npcOrigin;
  const ownAspect=require('./personal-aspect').defensiveEffect(s,targetId),
   pairedAspect=require('./independent-original-pair-methods').defensiveEffect(s,targetId,attackerId),
   aspect={defense:Math.max(ownAspect.defense,pairedAspect.defense),toughness:Math.max(ownAspect.toughness,pairedAspect.toughness)};
  if(c.status!=='ok')throw Error('Combatant no longer able to fight');
  if(att && att.status!=='ok')throw Error('Attacker cannot act while incapacitated, fleeing or dying');
  if(brace!==true&&brace!==false&&brace!=='auto')throw Error('Invalid bracing option');
  C.int(modifier,'attack modifier',-50,100);C.int(damage,'damage',0,200);C.int(offM,'offense magnitude',0,10);
  C.int(coverBonus,'verified environmental cover bonus',0,2);
  let independentSpark=null,independentQi=null;
  if(independentQiChoice!==null){
   if(!privateHumanAttacker||castingDC!==null||independentSparkChoice!==null||targetId!==s.battle?.enemyId||
    flank||press||charge||calledShot||adv||!nonlethal||activeDefense||coverBonus)
    throw Error('Independent Qi Strike requires the original learned reinforcement attack');
   independentQi=require('./independent-original-qi-strike').prepareStrike(s,attackerId,independentQiChoice);
   const p=independentQi.action;
   if(modifier!==p.modifier||damage!==p.damage||offM!==p.offM)throw Error('Independent Qi Strike must use the original learned profile');
  }
  if(independentSparkChoice!==null&&(!privateHumanAttacker||castingDC===null))throw Error('Independent Spark requires real human casting');
  if(castingDC!==null){
    C.int(castingDC,'casting DC',2,100); C.int(manaCost,'Mana cost',0,1000);
    if(fieldCast){
      if(!personalCandidate||!deferCandidate||!privateHumanAttacker||!(privateHumanTarget&&s.battle?.mode==='tactical-independent-v2'||s.battle?.mode==='tactical-v2'&&targetId===s.battle.enemyId&&targetId==='beast:'+s.battle.beastId))
       throw Error('Original committed independent field cast required');
    }else if(attackerId && attackerId!=='player'){
      if(!independentSparkChoice||!privateHumanAttacker||targetId!==s.battle?.enemyId||
       flank||press||charge||calledShot||adv||!nonlethal||activeDefense||coverBonus)
        throw Error('Non-player spell requires an original independently chosen basic Spark');
      independentSpark=require('./independent-arcane-external-mana').prepareSpark(s,attackerId,independentSparkChoice);
      const p=independentSpark.profile;
      if(modifier!==p.modifier||damage!==p.damage||offM!==p.offM||castingDC!==p.castingDC||manaCost!==p.manaCost)
        throw Error('Independent Spark must use the original learned spell profile');
    }else if(!playerPayment&&s.player.mana<manaCost)throw Error('Insufficient Mana');
  }
  const extra=(flank?2:0)+(press?2:0)+(charge?2:0)-(calledShot?4:0)-(att?penalty(att):0);
  if(att&&(press||charge))att.pressing=true;
  const pairRng=independentPairBeast===null?null:require('./independent-original-pair-methods').combatRng(s,independentPairBeast,{
   attackerId,targetId,modifier,damage,offM,nonlethal,
   extraAction:!!(adv||flank||press||charge||calledShot||activeDefense||coverBonus||castingDC!==null||independentSparkChoice||independentQiChoice)});
  if(difficultyContext!==undefined){if(s.mechanicsVersion!==2||independentSparkChoice||independentQiChoice||independentPairBeast)throw Error('Isolated source-backed attack context only');require('./situational-difficulty').derive(c.defense,difficultyContext);}
  const {dice,kept}=C.roll(personalCandidate||independentSpark?.p||independentQi?.p||pairRng||s,adv);
  if(independentQi)require('./independent-original-qi-strike').recordStrike(s,independentQi,kept);
  const total=kept+modifier+extra;
  const originalDefense=c.defense+aspect.defense+(activeDefense?3:0)+coverBonus-(c.pressing?2:0);
  const defense=difficultyContext===undefined?originalDefense:require('./situational-difficulty').derive(originalDefense,difficultyContext).dc;
  if(activeDefense)c.reactionUsed=true;
  // Attack spells must clear the casting threshold on THIS roll; no second die.
  if(castingDC!==null && total+C.naturalAdjustment(kept)<castingDC){
    const margin=total+C.naturalAdjustment(kept)-castingDC;
    const fizzle=C.degree(margin),spent=fizzle==='setback'?Math.floor(manaCost/2):manaCost;
    if(independentSpark)require('./independent-arcane-external-mana').recordSpark(s,independentSpark,kept,penalty(att),spent);
    else if(playerPayment)playerPayment.pay(spent);
    else if(!fieldCast)s.player.mana-=spent;
    const result={hit:false,fizzle,backlash:margin<=-10,manaSpent:spent,roll:kept,total,castingDC,defense};
    if(independentSpark||fieldCast)C.event(s,'roll',att.name+' attempts Arcane Spark; the spell fails to form.',{hit:false,roll:kept,fizzle:true,noPrivateHumanStats:true});
    else C.event(s,'roll',`🎲 Attack spell ${kept} ${modifier+extra>=0?'+':''}${modifier+extra} = ${total} vs casting DC ${castingDC} → ${result.fizzle}`,result);
    return result;
  }
  if(castingDC!==null){
    if(independentSpark)require('./independent-arcane-external-mana').recordSpark(s,independentSpark,kept,penalty(att),manaCost);
    else if(playerPayment)playerPayment.pay(manaCost);
    else if(!fieldCast)s.player.mana-=manaCost;
  }
  const committed={targetId,attackerId,modifier,extra,damage,offM,kept,dice,total,defense,aspect,charge,calledShot,brace,nonlethal,castingDC,manaCost,privateHumanAttacker,privateHumanTarget,pairRng:!!pairRng};
  if(deferCandidate)return committed;
  return resolveDirectAttack(s,committed);
}
function resolveDirectAttack(s,committed){
 const {targetId,attackerId,modifier,extra,damage,offM,kept,dice,total,defense,aspect,charge,calledShot,brace,nonlethal,castingDC,manaCost,privateHumanAttacker,privateHumanTarget,pairRng}=committed,c=get(s,targetId),att=attackerId?get(s,attackerId):null;
  if(kept===1 || (kept!==20&&total<defense)){
    const result={hit:false,roll:kept,total,defense,...(castingDC!==null?{manaSpent:manaCost}: {})};
    C.event(s,'roll',privateHumanAttacker||pairRng?
     `⚔️ ${att.name} attacks ${c.name}: d20 ${kept} → misses`:
     privateHumanTarget?`⚔️ ${c.name}: d20 ${kept} → attack misses`:
      `⚔️ ${c.name}: d20 ${kept} → miss vs Def ${defense}`,
     privateHumanTarget||privateHumanAttacker||pairRng?{hit:false,roll:kept,
      observed:observedCombatant(c),noPrivateHumanStats:true,
      ...(privateHumanAttacker?{independentHumanAttack:true}:{})}:result);
    return result;
  }
  const contact=confirmedContact(s,c,{kept,total,defense,damage,offM,aspect,charge,calledShot,brace,nonlethal});
  const {wound,ward,damageTotal}=contact;
  const result={hit:true,roll:kept,dice,total,defense,...contact,...(castingDC!==null?{manaSpent:manaCost}: {})};
  // Source-bind a genuinely survived Critical injury before the player later
  // travels to a real clinic. No raw attack or caller-authored injury qualifies.
  if(targetId==='player'&&c===s.table?.combatants?.player&&
     attackerId===s.battle?.enemyId&&s.battle?.mode==='wounds-v1'&&
     wound?.result==='Critical wound'&&c.status==='ok'&&
     wound.criticalSave?.success===true&&c.wounds[2]===1)
   result.criticalWitness={
    origin:'verified-conscious-critical-combat-hit',targetId:'player',
    enemyId:attackerId,location:s.world.location,
    worldMinute:s.world.minutes,
    source:'Real wound combat exchange with independently profiled opponent and successful Critical Vigor save'
   };
  C.event(s,'combat',privateHumanAttacker||pairRng?
    `⚔️ ${att.name} strikes ${c.name}: d20 ${kept} → ${observedCombatant(c).condition}`:
    privateHumanTarget?
    `⚔️ ${c.name}: d20 ${kept} → ${observedCombatant(c).condition}`:
    `⚔️ ${c.name}: d20 ${kept}, damage ${damageTotal} vs T${c.toughness} → ${ward?'Ward absorbed':wound.result}`,
   privateHumanTarget||privateHumanAttacker||pairRng?{hit:true,roll:kept,
    observed:observedCombatant(c),noPrivateHumanStats:true,
    ...(privateHumanAttacker?{independentHumanAttack:true}:{})}:result);
  return result;
}
function attack(s,args){return attackResolved(s,args);}
function candidatePlayerArcaneContact(s,args,payment){
 if(s.mechanicsVersion!==2||s.battle?.mode!=='tactical-v2'||args.attackerId!=='player'||args.targetId!==s.battle.enemyId||!payment||!Number.isInteger(args.castingDC))throw Error('Original paid player Arcane contact required');
 return attackResolved(s,args,null,false,false,payment);
}
// Internal consequence entry for the already source-verified, paid personal
// Qi contact owner. No public rule route exposes this calculation. Both
// live execution and historical scratch replay use the identical attack
// check, Ward, brace, magnitude and harm law; only the attack RNG owner
// differs. The enclosing owner must verify learning, position and choice.
function candidateQiContact(s,{actorId,targetId,modifier,difficultyContext}={},defer=false){
 const id=typeof actorId==='string'&&/^emergent:person_[0-9]+$/.test(actorId)?actorId.slice(9):null,
  p=id&&s.table?.realm?.emergentPeople?.people?.[id],attackerId='npc_'+id,
  body=s.table?.combatants?.[attackerId],f=s.battle,
  participants=f?.tacticalOpening?.source?.participants,
  field=f?.mode==='tactical-independent-v2'&&Array.isArray(participants)&&
   participants.some(x=>x.combatantId===attackerId&&x.actorId===actorId)&&
   participants.some(x=>x.combatantId===targetId&&x.actorId===s.table?.combatants?.[targetId]?.npcOrigin?.actorId)&&
   attackerId!==targetId;
 if(s.mechanicsVersion!==2||!p||p.actorId!==actorId||body?.npcOrigin?.actorId!==actorId||
  !Number.isInteger(p.rngState)||p.rngState<1||p.rngState>0xffffffff||
  !(field||!defer&&f?.mode==='tactical-v2'&&f.enemyId===targetId&&targetId==='beast:'+f.beastId))
  throw Error('Original candidate personal Qi contact owner required');
 return attackResolved(s,{attackerId,targetId,modifier,damage:8,offM:0,nonlethal:true,
  ...(difficultyContext===undefined?{}:{difficultyContext})},p,defer);
}
function applyCandidateQiContact(s,committed){
 if(s.battle?.mode!=='tactical-independent-v2'||!committed||committed.damage!==8||committed.nonlethal!==true||committed.castingDC!==null||!committed.privateHumanAttacker||!committed.privateHumanTarget)throw Error('Original prepared independent contact required');
 return resolveDirectAttack(s,committed);
}
// Arcane uses exactly the same deferred attack/check and impact path as
// Qi. The existing personal Mana owner, not Combat or the player, pays.
// A composed spell is checked against its actual functional cost law,
// never against a list of previously tested spell outputs. Historical
// profile provenance remains the independent field owner's responsibility.
function supportedSparkTerms(profile){
 if(profile?.preparedVariation==='composed'){
  try{
   const d=require('./creation-design'),law=d.variantLaw({system:'arcane',techniqueId:'arcane_spark'},'composed',profile.composition);
   return d.arcaneCompositionFits(profile.stage,law)&&profile.damage===6+law.damageDelta&&profile.castingDC===law.formula.castingDC&&
    profile.manaCost===law.energy&&profile.offM===0&&profile.modifierDelta===law.modifierDelta&&profile.extraStamina===law.extraStamina;
  }catch{return false;}
 }
 return !!profile&&[4,6,7].includes(profile.damage)&&[11,12].includes(profile.castingDC)&&[1,2,3].includes(profile.manaCost);
}
function candidateSparkContact(s,{actorId,targetId,profile,difficultyContext}={}){
 const id=typeof actorId==='string'&&/^emergent:person_[0-9]+$/.test(actorId)?actorId.slice(9):null,
  p=id&&s.table?.realm?.emergentPeople?.people?.[id],attackerId='npc_'+id,
  f=s.battle,snap=f?.tacticalActions?.initial?.independentArcaneParticipant,
  wild=f?.mode==='tactical-v2'&&f.enemyId===targetId&&targetId==='beast:'+f.beastId&&snap?.actorId===actorId&&snap.owner===profile?.owner&&snap.body?.npcOrigin?.seal===profile?.originalEntrySeal,
  entries=f?.tacticalOpening?.source?.participants,
  a=entries?.find(x=>x.actorId===actorId&&x.combatantId===attackerId),
  target=entries?.find(x=>x.combatantId===targetId);
 if(s.mechanicsVersion!==2||!p||p.actorId!==actorId||
  s.table?.combatants?.[attackerId]?.npcOrigin?.actorId!==actorId||
  !(wild||f?.mode==='tactical-independent-v2'&&a&&target&&target!==a&&s.table?.combatants?.[targetId]?.npcOrigin?.actorId===target.actorId&&JSON.stringify(a.profile)===JSON.stringify(profile))||
  profile?.techniqueId!=='arcane_spark'||
  !Number.isInteger(p.rngState)||p.rngState<1||p.rngState>0xffffffff||
  !supportedSparkTerms(profile))
  throw Error('Original prepared independent Spark contact required');
 return attackResolved(s,{attackerId,targetId,modifier:profile.modifier,damage:profile.damage,
  offM:profile.offM,nonlethal:true,castingDC:profile.castingDC,manaCost:profile.manaCost,
  ...(difficultyContext===undefined?{}:{difficultyContext})},p,true,true);
}
function applyCandidateSparkContact(s,committed,profile){
 if(!['tactical-independent-v2','tactical-v2'].includes(s.battle?.mode)||!committed)throw Error('Original prepared independent Spark required');
 if(committed.fizzle)return committed;
 if(!(profile?supportedSparkTerms(profile)&&['damage','castingDC','manaCost','offM','modifier'].every(k=>profile[k]===committed[k]):supportedSparkTerms(committed))||
  committed.nonlethal!==true||!committed.privateHumanAttacker||!(s.battle.mode==='tactical-independent-v2'&&committed.privateHumanTarget||s.battle.mode==='tactical-v2'&&committed.targetId===s.battle.enemyId&&committed.targetId==='beast:'+s.battle.beastId))
  throw Error('Original prepared independent Spark required');
 return resolveDirectAttack(s,committed);
}
function contestForce(s,{a,b}={}){
  if(!a||!b)throw Error('Two combatants required');
  C.int(a.magnitude,'A magnitude',0,20);C.int(b.magnitude,'B magnitude',0,20);
  C.int(a.modifier,'A modifier',-100,100);C.int(b.modifier,'B modifier',-100,100);
  const diff=a.magnitude-b.magnitude;
  if(diff>=3 || (diff===2&&!b.leverage))return {winner:'a',gap:diff,rolled:false};
  if(diff<=-3 || (diff===-2&&!a.leverage))return {winner:'b',gap:diff,rolled:false};
  const pair=C.opposed(s,{modifier:a.modifier,adv:diff===1?1:diff===-2?-1:0,label:a.label||'A'},
    {modifier:b.modifier,adv:diff===-1?1:diff===2?-1:0,label:b.label||'B'});
  return {...pair,gap:diff,rolled:true};
}
function newRound(s,{ids=null}={}){
 const combatants=s.table?.combatants||{};
 const targets=ids??Object.keys(combatants);
 if(!Array.isArray(targets)||targets.some(id=>!Object.hasOwn(combatants,id)))throw Error('Unknown combatant in round');
 const fallen=[];
 for(const id of targets){
  const c=combatants[id];
  c.reactionUsed=false;c.pressing=false;
  if(c.status==='dying'){
   c.dyingRounds--;
   if(c.dyingRounds<=0){c.status='dead';fallen.push(id);}
  }
 }
 return {roundAdvanced:true,fallen};
}
// Original independent Body III physiology and the personally demonstrated
// public breathing method support the very SAME existing legal Recover.
// Historical offscreen owners pass their actual action minute; no public
// rule accepts a chosen bonus, another Recover charge or a free night.
function independentRecoveryContext(s,id,minute=s.world.minutes){
 if(typeof id!=='string'||!/^npc_person_[0-9]+$/.test(id)||!Number.isInteger(minute)||
  minute<0||minute>s.world.minutes)return null;
 const p=s.table?.realm?.emergentPeople?.people?.[id.slice(4)],
  body=s.table?.combatants?.[id],r=p?.originalBodyOrganCycleThree;
 if(!p||body?.npcOrigin?.actorId!==p.actorId||!r?.completed)return null;
 const row=r.sessions?.find(x=>x.seal===r.originalCycleThreeSourceHash);
 if(!row||!row.source?.completedAfter||row.source.startMinute+row.source.actualMinutes>minute||
  !require('./independent-original-body-organ-cycle-three').verify(s,p))return null;
 const school=require('./independent-original-civic-practice').schoolApplication(s,p,'openpeak_rescue_breath',minute);
 return {organSourceHash:row.seal,organBonus:1,
  schoolSourceHash:school?.sourceHash||null,schoolBreath:school?1:0};
}
function recover(s,{id,enduranceTrained=false,originalActionMinute=s.world.minutes}={}){
 const c=get(s,id),limit=enduranceTrained?2:1;
 if(c.status!=='ok')throw Error('Cannot recover while out of the fight');
 c.recoverUses ||= 0;
 if(c.recoverUses>=limit)return {gained:0,uses:c.recoverUses};
 c.recoverUses++;
 const old=c.stamina;
 // Poor Vigor can prevent recovery, but never makes the Recover action
 // *consume* Stamina or drive the wound-model pool below zero.
 // Earned physiological adaptation improves one existing legal Recover action.
 // It does not grant an extra turn, remove an injury or change beast actions.
 let organBonus=0,schoolBreath=0;
 if(id==='player'&&s.player?.body?.cycles?.includes('Organ Cycle')){
  try{
   require('./disciplines').organEarned(s);
   organBonus=1;
   // A named rescue breathing method must come from an actual later
   // professional field demonstration with authenticated prior work.
   // The same physical breathing supports one already-legal Recover,
   // not extra turns, health restoration or an inherited technique.
   if(require('./world-practice').earnedSchoolApplication(
     s,'openpeak_rescue_breath'))schoolBreath=1;
  }catch{} // Stage numbers, invented school membership and unverifiable reports grant no benefits.
 }
 const originalRecoveryContext=independentRecoveryContext(s,id,originalActionMinute);
 if(originalRecoveryContext){
  organBonus=originalRecoveryContext.organBonus;schoolBreath=originalRecoveryContext.schoolBreath;
 }
 c.stamina=Math.min(c.maxStamina,c.stamina+Math.max(0,2+c.vigor+organBonus+schoolBreath));
 return {gained:c.stamina-old,uses:c.recoverUses,
  ...(originalRecoveryContext?{originalRecoveryContext}: {})};
}
// All human wound recovery uses this original owner. Completing a REAL
// eight-hour night already advanced by Unified.sleep must not advance another
// full world day (and must not unlock Serious or Critical wound healing).
function applyRest(c,nights,weeks){
 c.wounds[0]=Math.max(0,c.wounds[0]-nights);
 if(nights){c.stamina=c.maxStamina;c.firstAided=false;c.recoverUses=0;}
 c.wounds[1]=Math.max(0,c.wounds[1]-weeks);
 if(weeks)c.wounds[0]=0;
 if(['incapacitated','knocked_out'].includes(c.status)&&c.wounds[2]===0)c.status='ok';
}
// Generic original patient physiology for a completed, independently
// justified clinical course. Providers, species compatibility, consent,
// supplies, costs, care days, hazard and medical success are NOT decided here.
// Original owners must establish those requirements before calling this pure
// body transition. Never silently heal Critical injuries on ordinary rest.
function completedClinicalDowngrade(s,id,from){
 const c=get(s,id),idx={serious:1,critical:2}[from];
 if(!idx||c.status==='dead'||c.status==='dying'||
  c.wounds[idx]<1||c.wounds[idx-1]>=c.boxes[idx-1])
  throw Error('Original actual patient and available wound receiving box required for a completed clinical step');
 const before=[...c.wounds],status=c.status,stamina=c.stamina;
 c.wounds[idx]--;c.wounds[idx-1]++;
 return {combatantId:id,from,to:from==='critical'?'serious':'light',
  originalBefore:before,originalAfter:[...c.wounds],
  statusUnchanged:c.status===status,staminaUnchanged:c.stamina===stamina,
  noClinicalTimeStaffConsentOrMaterialInferred:true};
}
// An independently verified rehabilitative source can change the original
// patient motor status without erasing wounds or refilling Stamina.
function completedMotorRehabilitation(s,id){
 const c=get(s,id);
 if(!['knocked_out','incapacitated'].includes(c.status)||
  c.wounds[2]!==0||c.lingeringPenalty)
  throw Error('Previously sourced completed clinical motor recovery and no remaining Critical wound required');
 const before=[...c.wounds],stamina=c.stamina;
 c.status='ok';c.dyingRounds=null;c.lingeringPenalty=1;
 return {combatantId:id,originalWoundsUnchanged:JSON.stringify(c.wounds)===JSON.stringify(before),
  originalStaminaUnchanged:c.stamina===stamina,
  lingeringFunctionalPenalty:1,noInstantFullFitnessOrMedicalConsent:true};
}
function completedMotorFollowup(s,id){
 const c=get(s,id);
 if(c.status!=='ok'||c.lingeringPenalty!==1)
  throw Error('Previously verified functional restriction and genuine completed followup are required');
 const wounds=[...c.wounds],stamina=c.stamina;
 c.lingeringPenalty=0;
 return {combatantId:id,remainingOriginalWounds:[...c.wounds],
  originalWoundsUnchanged:JSON.stringify(c.wounds)===JSON.stringify(wounds),
  originalStaminaUnchanged:c.stamina===stamina,
  noAdditionalMedicalWoundCureInferred:true};
}
// Shared ORIGINAL balm effect: one Light box only. The caller is the
// original material/consent/time owner; this is never a generic free heal.
function completedLightBalm(s,id){
 const c=get(s,id);
 if(c.wounds[0]<1)throw Error('An actual original Light wound is required');
 c.wounds[0]--;
 return {treated:'Light wound',wounds:[...c.wounds],
  oneOriginalLightBoxTreated:true,noTimeOrMaterialsChangedHere:true};
}
function completedNight(s,id){
 const c=get(s,id);
 applyRest(c,1,0);
 return {wounds:[...c.wounds],stamina:c.stamina,status:c.status,
  completedNights:1,additionalTimeAdvanced:false};
}
// Exactly the original Combat.rest(...,{weeks:1}) wound law, but the six
// days have ALREADY elapsed in the independent world's recorded life tick.
// Only the source-verifying sixday rest owner may call this without another
// W.advance. One Serious and all Light injuries heal; never Critical.
function completedWeek(s,id){
 const c=get(s,id);
 applyRest(c,0,1);
 return {wounds:[...c.wounds],stamina:c.stamina,status:c.status,
  completedWeeks:1,additionalTimeAdvanced:false};
}
function rest(s,{id,nights=0,weeks=0}={}){
 const c=get(s,id);
 C.int(nights,'nights',0,365);C.int(weeks,'weeks',0,52);
 applyRest(c,nights,weeks);
 const elapsed=nights+6*weeks;
 if(elapsed)W.advance(s,elapsed);
 return {wounds:[...c.wounds],stamina:c.stamina,status:c.status,daysPassed:elapsed};
}
function publicCombatant(c){
  return {name:c.name,stamina:c.stamina,maxStamina:c.maxStamina,wounds:[...c.wounds],status:c.status};
}
// A non-player's mechanical profile is GM-only. A human can infer injury
// through observable behaviour, not exact boxes, stamina or resistances.
function observedCombatant(c){
 const [light,serious,critical]=c.wounds;
 const condition=c.status!=='ok'?c.status:
   critical?'gravely wounded':serious?'visibly hurt':light?'minor visible wounds':
   c.stamina<c.maxStamina/3?'badly winded':'no obvious wound';
 return {name:c.name,condition};
}
module.exports={severity,makeCombatant,penalty,harm,completeCandidateMortal,stabilizeCandidateMortal,completedClinicalDowngrade,completedMotorRehabilitation,completedMotorFollowup,register,get,attack,candidatePlayerArcaneContact,candidateQiContact,applyCandidateQiContact,candidateSparkContact,applyCandidateSparkContact,contestForce,newRound,recover,independentRecoveryContext,rest,completedLightBalm,completedNight,completedWeek,publicCombatant,observedCombatant};