'use strict';
// #11. Genuine Fourth Circle Dynamic Architecture, preserving original core,
// three-circle matrix, independent bodily costs and earlier learnt spells.
// Geometry may be authored freely; labels never grant a castable spell.
const Crypto=require('node:crypto'),E=require('../engine.js'),C=require('./core'),
 Build=require('./build'),D=require('./disciplines');
const ORIGIN='source-earned-fourth-arcane-dynamic-architecture-v1',
 MAP='witnessed-existing-three-circle-dynamic-geometry-v1',
 PRACTICE='witnessed-dynamic-arcane-channel-calibration-v1',
 BREAKTHROUGH='witnessed-fourth-circle-live-geometry-reconfiguration-v1',
 REPAIR='witnessed-original-mana-matrix-repair-v1';
const Law=require('./higher-architecture-shared-original-law');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const i=(x,a=0,b=1000000000)=>Number.isInteger(x)&&x>=a&&x<=b;
const prose=(x,a=12,b=900)=>typeof x==='string'&&x.trim().length>=a&&x.trim().length<=b;
const keys=(p,k)=>p&&typeof p==='object'&&!Array.isArray(p)&&
 Object.keys(p).every(x=>k.includes(x));
function witness(s,index,origin){
 if(!i(index,0,s.log.length-1))throw Error('An original personally witnessed Arcane structural event is required');
 const e=s.log[index],d=e?.details;
 if(e?.type!=='story'||d?.origin!==origin||
  d.location!==s.world.location||!prose(e.text,18,900))
  throw Error('This activity has no genuine local Arcane source witness');
 return structuredClone(e);
}
function third(s){
 const a=s.player?.arcane,p=s.table?.arcaneArchitecture?.circle3;
 if(!a||!p||a.circles<3||a.coreIgnited!==true||
  !prose(p.matrixGeometry,30,500)||!i(p.completedMinute,0,s.world.minutes))
  throw Error('Actual original Third Circle Matrix Formation must be earned first');
 if(a.circles===3)D.verifyThirdCircle(s);
 const history=s.table?.disciplineTraining?.arcane?.history||[];
 if(!history.some(x=>x.target==='circle3'&&x.witnessSource==='earned-third-circle-matrix-formation-v1'))
  throw Error('Original third-matrix construction history is missing');
 return {a,p,sourceHash:hash(p)};
}

// Candidate IV extends the original owner, rather than a second Circle,
// resource or progression owner. Historical verification never rolls the
// living actor again; it recomputes the recorded check on a local RNG.
const Depth=require('./arcane-architecture-depth'),Response=require('./capability-response');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const actor=s=>s.player.capabilityProfile.grouped.source.actorId;
const candidate=s=>s.mechanicsVersion===2;
function currentWitness(s,w,origin,minute,site){
 return w?.type==='story'&&w.details?.origin===origin&&w.details.actorId===actor(s)&&
  w.details.location===site&&w.day===E.day({world:{minutes:minute}})&&w.time===E.clock({world:{minutes:minute}})&&prose(w.text,18,900);
}
function matrixRoot(s){return require('./arcane-early-capability').matrixRoot(s);}
function candidateInitial(s,base,source){
 const d=source.witness.details,root=base.earnedMatrix;
 if(!root||source.minute<root.completedMinute||!currentWitness(s,source.witness,MAP,source.minute,d.location)||
  d.matrixFormationSeal!==root.sourceSeal||d.existingChannels!==3||!Depth.valid(4,'map',d,null,3)||d.architectureScope.channels!==3||
  !prose(d.observedChannelResponse,25,900)||!prose(d.knownCountertest,25,900))
  throw Error('Actual candidate three-channel dynamic design and matrix source required');
 const archive=s.table?.powerPhysiology?.arcane?.candidateLatticeFeedback||[];
 if(archive.some(r=>r.source.minute+15>source.minute))throw Error('Feedback work overlaps original dynamic architecture');
 const credit={points:base.circleLattice?.points??0,sourceSeals:archive.map(r=>r.seal)};
 if(credit.points>0&&d.actualPriorFeedbackApplies!==true)
  throw Error('Existing matrix feedback must be credited to the same three-channel source');
 const a=Depth.initial(4,d,3);a.components.matrixFeedback=credit.points;
 return {architecture:a,credit};
}
function candidateSnapshot(s,l,e,kind){
 const p=s.player,b=s.table?.combatants?.player,a=p.arcane,d=e.details;
 if(!b||b.status!=='ok'||b.stamina!==p.stamina||b.ward||b.candidateMeridianReinforcement||b.wounds.some(n=>n>0)||p.conditions?.length||
  s.table?.activeTacticalPursuit||!currentWitness(s,e,kind==='practice'?PRACTICE:kind==='repair'?REPAIR:BREAKTHROUGH,s.world.minutes,s.world.location)||
  d.designSeal!==l.sourceHash||!Depth.valid(4,kind,d,l.architecture,3))
  throw Error('Current actual dynamic architecture component and safe canonical body required');
 return {actorId:actor(s),location:s.world.location,designSeal:l.sourceHash,
  intelligence:p.attributes.int,rank:p.skills.arcana.rank,stabilityBefore:a.coreStability,
  rngBefore:s.rngState,manaBefore:p.mana,staminaBefore:p.stamina,maxManaBefore:p.maxMana,
  skillBefore:structuredClone(p.skills.arcana)};
}
function candidateFinish(s,b,check){
 require('./earned-practice').award(s,{skill:'arcana',check,risky:true});
 return {...b,rngAfter:s.rngState,manaAfter:s.player.mana,staminaAfter:s.player.stamina,
  maxManaAfter:s.player.maxMana,stabilityAfter:s.player.arcane.coreStability,skillAfter:structuredClone(s.player.skills.arcana)};
}
function candidateReplay(s,base){
 const a=s.player.arcane,l=s.table?.arcaneArchitecture?.dynamicFourth;
 if(!l){if(a.circles>=4)throw Error('Original candidate Fourth Circle formation missing');return base;}
 const need=v=>{if(!v)throw Error('Original candidate Fourth Circle architecture, check or resource proof differs');};
 const H=require('./arcane-hollow-crown'),hollow=H.playerAnatomy(s);
 const x=l.source;
 need(base.earnedMatrix&&l.origin===ORIGIN&&x?.origin===ORIGIN&&l.sourceHash===hash(x)&&
  l.thirdHash===hash(base.earnedMatrix.formation)&&x.thirdHash===l.thirdHash&&x.witnessHash===hash(x.witness)&&
  prose(x.design,30,900)&&prose(x.channelInteraction,25,900)&&prose(x.interference,25,900)&&prose(x.safety,25,900)&&
  i(x.minute,base.earnedMatrix.completedMinute,s.world.minutes)&&Array.isArray(l.attempts)&&Array.isArray(l.repairs)&&Array.isArray(l.transitions));
 const init=candidateInitial(s,base,x),arch=init.architecture;
 need(eq(init.credit,x.candidateCredit));
 let last=x.minute,strain=0,formed=null,lattice=base.circleLattice??null;
 const seen=new Set([x.witnessHash]),events=[...l.attempts.map(row=>({row,kind:'practice'})),...l.repairs.map(row=>({row,kind:'repair'})),...l.transitions.map(row=>({row,kind:'form'}))].sort((u,v)=>u.row.source.minute-v.row.source.minute);
 need(events.length<=1024);
 for(const {row,kind} of events){
  const t=row.source,b=t.candidate,d=t.witness?.details;
  need(!formed&&row.origin===ORIGIN&&t.origin===ORIGIN&&row.seal===hash(t)&&
   t.kind===(kind==='practice'?'attempt':kind==='repair'?'repair':'fourth-circle-integration')&&
   i(t.minute,last,s.world.minutes)&&i(t.minutes,kind==='form'?30:15,480)&&t.minute+t.minutes<=s.world.minutes&&
   b?.actorId===actor(s)&&b.designSeal===l.sourceHash&&d?.designSeal===l.sourceHash&&
   currentWitness(s,t.witness,kind==='practice'?PRACTICE:kind==='repair'?REPAIR:BREAKTHROUGH,t.minute,b.location)&&
   t.witnessHash===hash(t.witness)&&!seen.has(t.witnessHash)&&Depth.valid(4,kind,d,arch,3)&&
   i(b.intelligence,1,30)&&i(b.rank,0,5)&&b.rank===b.skillBefore?.rank&&i(b.stabilityBefore,45,100)&&i(b.rngBefore,1,0xffffffff));
  const law=Law.arcaneFourth(kind,t.minutes,b.intelligence,b.rank,b.stabilityBefore),rng={rngState:b.rngBefore},
   roll=C.die(rng),check={dice:[roll],...C.resolvedCheck(roll,law.modifier,law.dc)},skill=structuredClone(b.skillBefore);
  E.applySkillPractice(skill,check.success?2:1,Math.floor(t.minute/8640));
  const beforePoints=Depth.total(arch),after=Law.arcaneState(4,kind,0,strain,b.stabilityBefore,check);
  need(eq(check,t.check)&&t.roll===roll&&b.rngAfter===rng.rngState&&eq(skill,b.skillAfter)&&
   t.checkEvent?.type==='roll'&&t.checkEventHash===hash(t.checkEvent)&&eq(t.checkEvent.details,check)&&t.checkEvent.day===t.witness.day&&t.checkEvent.time===t.witness.time&&
   t.manaSpent===law.energy&&t.staminaSpent===law.stamina&&i(b.manaBefore,law.energy,100000)&&i(b.staminaBefore,law.stamina,100000)&&
   i(b.maxManaBefore,b.manaBefore,100000)&&(!hollow||b.maxManaBefore===H.formedCapacity(hollow,3))&&b.manaAfter===b.manaBefore-law.energy&&b.staminaAfter===b.staminaBefore-law.stamina&&b.stabilityAfter===after.stability&&
   b.maxManaAfter===(kind==='form'&&check.success?(hollow?H.formedCapacity(hollow,4):Math.max(b.maxManaBefore,Build.arcaneProfile(4).mana)):b.maxManaBefore));
  if(kind==='practice'){
   need(strain<5&&prose(d.channelTest,20,900)&&prose(d.failureLimit,20,900));
   const score=Response.profile(s,Depth.aptitude(4,d.architectureComponent)).score,
    change=Depth.correction(4,arch,d,check,score,require('./meridian-web-capability').response);
   need(eq(t.candidateResponse,change)&&t.earned===change.correction/1000&&t.strainAdded===after.strain-strain);
   need(t.total===Depth.apply(arch,change));
   if(!lattice?.earned&&arch.components.matrixFeedback===3){
    lattice={points:3,required:3,earned:{name:'Circle-Lattice Stabilisation',after:3,completedMinute:t.minute+t.minutes,
     sourceSeals:[base.earnedMatrix.sourceSeal,...init.credit.sourceSeals,...l.attempts.filter(r=>r.source.minute<=t.minute&&r.source.candidateResponse?.component==='matrixFeedback'&&r.source.check.success).map(r=>r.seal)],
     scope:{channels:3,matrixFormationSeal:base.earnedMatrix.sourceSeal}},noNewCircleOrSpell:true};
   }
  }else if(kind==='repair'){
   need(strain>0&&prose(d.actualDamage,25,900)&&prose(d.method,25,900)&&t.strainBefore===strain&&t.strainAfter===after.strain);
  }else{
   need(beforePoints===6&&strain<=2&&t.pointsAtAttempt===6&&t.formed===check.success&&prose(d.changedDuringCasting,25,900)&&prose(d.interferenceCounter,25,900));
   if(check.success){
    const p=Build.arcaneProfile(4);
    need(eq(t.capacity,{oldMana:b.manaBefore,newMana:b.manaAfter,oldMax:b.maxManaBefore,newMax:b.maxManaAfter,channels:p.channels,maxComplexity:p.maxComplexity}));
    formed=row;
   }else need(t.capacity===null);
  }
  strain=after.strain;last=t.minute+t.minutes;seen.add(t.witnessHash);
 }
 need(eq(l.architecture,arch)&&l.points===Depth.total(arch)&&l.strain===strain&&!!formed===(a.circles>=4));
 const result={...base,...(lattice?{circleLattice:lattice}:{}),dynamicArchitecture:{scope:arch.scope,components:arch.components,points:l.points,strain:l.strain,sourceSeal:l.sourceHash,formed:!!formed,noNewCircleOrSpell:!formed}};
 if(!formed)return result;
 need(a.dynamicGeometry===x.design&&a.circles>=4);
 const quality=Math.min(({exceptional:1000,strong:850,success:650})[formed.source.check.degree]||0,formed.source.candidate.stabilityBefore*10);
 need(quality>0);
 const v={...base.relativePermille};v.force+=Math.trunc(17000*quality/1000);v.speed+=Math.trunc(1875*quality/1000);v.impactTolerance+=Math.trunc(38000*quality/1000);
 v.latency=Math.max(1,Math.ceil(v.latency*(1-(1-75/105)*quality/1000)));
 return {...result,relativePermille:v,earnedEarlyStructures:[...base.earnedEarlyStructures,'circle4'],
  earnedFourth:{sourceSeal:formed.seal,completedMinute:formed.source.minute+formed.source.minutes,quality,scope:structuredClone(arch.scope),designSeal:l.sourceHash},
  laterFormationQuality:quality,laterCalibration:'candidate-D14-higher-four-channel-v1'};
}

function verify(s){
 if(candidate(s)){candidateReplay(s,matrixRoot(s));return true;}
 const a=s.player?.arcane,root=s.table?.arcaneArchitecture,
  l=root?.dynamicFourth;
 if(!l)return (a?.circles||0)<4;
 if(!l||l.origin!==ORIGIN||l.thirdHash!==hash(root.circle3)||
  !l.source||l.sourceHash!==hash(l.source)||
  l.source.origin!==ORIGIN||l.source.thirdHash!==l.thirdHash||
  !l.source.witness||l.source.witnessHash!==hash(l.source.witness)||
  l.source.witness.details?.origin!==MAP||
  !prose(l.source.design,30,900)||
  !prose(l.source.channelInteraction,25,900)||
  !prose(l.source.interference,25,900)||
  !Array.isArray(l.attempts)||!Array.isArray(l.repairs)||
  !Array.isArray(l.transitions)||!i(l.points,0,6)||
  !i(l.strain,0,100)||!i(l.source.minute,0,s.world.minutes))
  return false;
 let points=0,strain=0,success=null;
 const events=[...l.attempts.map(e=>({kind:'attempt',e})),
   ...l.repairs.map(e=>({kind:'repair',e}))].sort((x,y)=>x.e.source.minute-y.e.source.minute);
 let last=l.source.minute;
 const used=new Set();
 for(const {kind,e} of events){
  const x=e?.source;
  if(e?.origin!==ORIGIN||e.seal!==hash(x)||
   x?.origin!==ORIGIN||x.kind!==kind||
   !i(x.minute,last,s.world.minutes)||!i(x.minutes,15,480)||
   !i(x.manaSpent,1,30)||!i(x.staminaSpent,1,20)||
   !i(x.roll,1,20)||x.check?.roll!==x.roll||
   !x.checkEvent||x.checkEventHash!==hash(x.checkEvent)||
   x.checkEvent.type!=='roll'||
   hash(x.checkEvent.details)!==hash(x.check)||
   !x.witness||x.witnessHash!==hash(x.witness)||
   x.witness.details?.origin!==(kind==='attempt'?PRACTICE:REPAIR)||
   used.has(x.witnessHash))
   return false;
  used.add(x.witnessHash);
  if(kind==='attempt'){
   if(x.earned!==(x.check.success?x.check.progress:0)||
    x.total!==Math.min(6,points+x.earned)||
    x.strainAdded!==(x.check.degree==='severe failure'?3:0))
    return false;
   points=x.total;strain=Math.min(100,strain+x.strainAdded);
  }else{
   if(x.strainBefore!==strain||
    x.strainAfter!==(x.check.success?Math.max(0,strain-2):strain))
    return false;
   strain=x.strainAfter;
  }
  last=x.minute+x.minutes;
 }
 if(points!==l.points||strain!==l.strain)return false;
 for(const t of l.transitions){
  const x=t?.source,profile=Build.arcaneProfile(4);
  if(t.origin!==ORIGIN||t.seal!==hash(x)||
   x?.origin!==ORIGIN||x.kind!=='fourth-circle-integration'||
   !i(x.minute,l.source.minute,s.world.minutes)||!i(x.minutes,30,480)||
   !i(x.manaSpent,1,50)||!i(x.staminaSpent,1,20)||
   !i(x.roll,1,20)||x.check?.roll!==x.roll||
   x.formed!==x.check.success||x.pointsAtAttempt!==6||
   x.witness.details?.origin!==BREAKTHROUGH||
   x.witnessHash!==hash(x.witness)||
   x.checkEventHash!==hash(x.checkEvent)||
   hash(x.checkEvent.details)!==hash(x.check)||
   used.has(x.witnessHash))
   return false;
  used.add(x.witnessHash);
  if(x.formed){
   if(success)return false;
   success=t;
   const cap=x.capacity;
   if(!cap||cap.newMax!==Math.max(cap.oldMax,profile.mana)||
    cap.newMana!==cap.oldMana-x.manaSpent||
    cap.channels!==profile.channels||
    cap.maxComplexity!==profile.maxComplexity||
    !i(cap.oldMana,x.manaSpent,100000)||!i(cap.oldMax,0,100000))
    return false;
  }else if(x.capacity!==null)return false;
 }
 if((a?.circles||0)===4&&!success)return false;
 if((a?.circles||0)===3&&success)return false;
 if(success&&a.circles===4){
  const p=Build.arcaneProfile(4),cap=success.source.capacity;
  if(a.channels!==p.channels||a.structuredMana!==p.mana||
   a.maxComplexity!==p.maxComplexity||a.intake!==p.intake||
   a.preparedCapacity!==p.prepared||
   a.dynamicGeometry!==l.source.design||
   s.player.maxMana<cap.newMax)
   return false;
 }
 return true;
}
function prerequisite(s){
 const {a,p,sourceHash}=third(s);
 if(a.circles!==3||a.coreStability<45||s.battle||s.encounter)
  throw Error('An intact, safe and originally earned Third Circle is needed for a fourth-Circle redesign');
 if(s.table?.arcaneArchitecture?.dynamicFourth&&!verify(s))
  throw Error('Saved dynamic Arcane geometry or original checks were altered');
 return {a,p,sourceHash};
}
function map(s,p={}){return candidate(s)?C.atomic(s,t=>mapOriginal(t,p)):mapOriginal(s,p);}
function mapOriginal(s,p={}){
 if(!keys(p,['design','channelInteraction','interference','safety',
  'witnessIndex'])||
  !prose(p.design,30,900)||!prose(p.channelInteraction,25,900)||
  !prose(p.interference,25,900)||!prose(p.safety,25,900))
  throw Error('Dynamic Circle proposal needs a real multi-channel redesign, interference and physical safety');
 const {sourceHash}=prerequisite(s);
 if(s.table.arcaneArchitecture.dynamicFourth)
  throw Error('The existing physical design must be developed, not replaced by a new declared rank');
 const e=witness(s,p.witnessIndex,MAP),d=e.details;
 if(!prose(d.observedChannelResponse,25,900)||
   !prose(d.knownCountertest,25,900)||
   d.existingChannels!==3)
  throw Error('An actual observed three-channel response is needed before redesign');
 const source={origin:ORIGIN,thirdHash:sourceHash,minute:s.world.minutes,
  design:p.design.trim(),channelInteraction:p.channelInteraction.trim(),
  interference:p.interference.trim(),safety:p.safety.trim(),
  witness:e,witnessHash:hash(e)};
 const initial=candidate(s)?candidateInitial(s,matrixRoot(s),source):null;
 if(initial)source.candidateCredit=initial.credit;
 s.table.arcaneArchitecture.dynamicFourth={origin:ORIGIN,thirdHash:sourceHash,
  source,sourceHash:hash(source),attempts:[],repairs:[],
  transitions:[],points:initial?Depth.total(initial.architecture):0,strain:0,...(initial?{architecture:initial.architecture}:{})};
 if(initial)verify(s);
 return {mapped:true,notConstructed:true,channels:3,noFreeSpell:true};
}
function work(s,p={}){return candidate(s)?C.atomic(s,t=>workOriginal(t,p)):workOriginal(s,p);}
function workOriginal(s,p={}){
 if(!keys(p,['witnessIndex','minutes'])||!i(p.minutes??60,15,480))
  throw Error('Actual Fourth Circle work requires a distinct local witness and real duration');
 const {a}=prerequisite(s),l=s.table.arcaneArchitecture.dynamicFourth;
 if(!l)throw Error('A genuine original dynamic Arcane design must precede practice');
 if(l.strain>=5)throw Error('Structural overload needs physical repair before another reconfiguration');
 if(l.points>=6)throw Error('Fourth Circle structural practice is ready for a separate live test');
 const e=witness(s,p.witnessIndex,PRACTICE);
 if(!prose(e.details.channelTest,20,900)||!prose(e.details.failureLimit,20,900))
  throw Error('Genuine local reconfiguration and a measured failure limit are required');
 const w=hash(e);
 if(l.attempts.some(x=>x.source.witnessHash===w))
  throw Error('One original Arcane exercise cannot be rerolled');
 const minutes=p.minutes??60,mode=Law.arcaneFourth('practice',minutes,s.player.attributes.int,s.player.skills.arcana?.rank||0,a.coreStability),mana=mode.energy,stamina=mode.stamina;
 if(!i(s.player.mana,mana,100000)||!i(s.player.stamina,stamina,100000))
  throw Error('Actual Mana and Stamina are insufficient to reconfigure this Circle');
 const before=s.world.minutes,b=candidate(s)?candidateSnapshot(s,l,e,'practice'):null;
 s.player.mana-=mana;s.player.stamina-=stamina;
 if(s.table?.combatants?.player)s.table.combatants.player.stamina=s.player.stamina;
 const check=C.check(s,{modifier:mode.modifier,dc:mode.dc,label:'Earned Fourth Circle live dynamic geometry calibration'});
 const event=structuredClone(s.log.at(-1));
 const delta=b?Depth.correction(4,l.architecture,e.details,check,Response.profile(s,Depth.aptitude(4,e.details.architectureComponent)).score,require('./meridian-web-capability').response):null;
 const earned=delta?delta.correction/1000:check.success?check.progress:0,
  damage=check.degree==='severe failure'?3:0;
 if(damage)a.coreStability=Math.max(1,a.coreStability-damage*2);
 l.points=delta?Depth.apply(l.architecture,delta):Math.min(6,l.points+earned);l.strain=Math.min(100,l.strain+damage);
 const source={origin:ORIGIN,kind:'attempt',minute:before,
  minutes,manaSpent:mana,staminaSpent:stamina,
  witness:e,witnessHash:w,check:structuredClone(check),
  checkEvent:event,checkEventHash:hash(event),
  roll:check.roll,earned,total:l.points,strainAdded:damage,...(b?{candidateResponse:delta,candidate:candidateFinish(s,b,check)}:{})};
 l.attempts.push({origin:ORIGIN,source,seal:hash(source)});
 E.advance(s,minutes);require('./world').finalizeTime(s,before);
 if(!verify(s))throw Error('Actual Arcane matrix practice no longer matches original check receipts');
 return {practised:true,check,earned,points:l.points,needed:6,
  strain:l.strain,manaSpent:mana,staminaSpent:stamina,
  minutes,noFreeMagic:true};
}
function repair(s,p={}){return candidate(s)?C.atomic(s,t=>repairOriginal(t,p)):repairOriginal(s,p);}
function repairOriginal(s,p={}){
 if(!keys(p,['witnessIndex','minutes'])||!i(p.minutes??60,15,480))
  throw Error('Arcane Core repair needs a real witnessed structural repair event and time');
 const {a}=prerequisite(s),l=s.table.arcaneArchitecture.dynamicFourth;
 if(!l||!l.strain)throw Error('No actually observed Arcane matrix strain needs correction');
 const e=witness(s,p.witnessIndex,REPAIR);
 if(!prose(e.details.actualDamage,25,900)||
  !prose(e.details.method,25,900))
  throw Error('An original diagnostic and repair method must be witnessed');
 const w=hash(e);
 if(l.repairs.some(x=>x.source.witnessHash===w))
  throw Error('This exact Arcane repair was already attempted');
 const minutes=p.minutes??60,mode=Law.arcaneFourth('repair',minutes,s.player.attributes.int,s.player.skills.arcana?.rank||0,a.coreStability),mana=mode.energy,stamina=mode.stamina;
 if(!i(s.player.mana,mana,100000)||!i(s.player.stamina,stamina,100000))
  throw Error('Repair requires actual Mana and physical effort');
 const before=s.world.minutes,b=candidate(s)?candidateSnapshot(s,l,e,'repair'):null;
 s.player.mana-=mana;s.player.stamina-=stamina;
 if(s.table?.combatants?.player)s.table.combatants.player.stamina=s.player.stamina;
 const check=C.check(s,{modifier:mode.modifier,dc:mode.dc,label:'Repair actual observed Mana matrix backlash'});
 const event=structuredClone(s.log.at(-1)),strainBefore=l.strain;
 l.strain=check.success?Math.max(0,strainBefore-2):strainBefore;
 if(check.success)a.coreStability=Math.min(100,a.coreStability+2);
 const source={origin:ORIGIN,kind:'repair',minute:before,
  minutes,manaSpent:mana,staminaSpent:stamina,
  witness:e,witnessHash:w,roll:check.roll,check:structuredClone(check),
  checkEvent:event,checkEventHash:hash(event),
  strainBefore,strainAfter:l.strain,...(b?{candidate:candidateFinish(s,b,check)}:{})};
 l.repairs.push({origin:ORIGIN,source,seal:hash(source)});
 E.advance(s,minutes);require('./world').finalizeTime(s,before);
 if(!verify(s))throw Error('Source-based Arcane repair history was altered');
 return {repaired:check.success,check,strain:l.strain,
  manaSpent:mana,staminaSpent:stamina,minutes,
  noInstantPerfectCore:true};
}
function complete(s,p={}){return candidate(s)?C.atomic(s,t=>completeOriginal(t,p)):completeOriginal(s,p);}
function completeOriginal(s,p={}){
 if(!keys(p,['witnessIndex','minutes'])||!i(p.minutes??90,30,480))
  throw Error('Fourth Circle needs an independently witnessed live reconfiguration test');
 const {a}=prerequisite(s),l=s.table.arcaneArchitecture.dynamicFourth;
 if(!l||l.points<6||l.strain>2)throw Error('Source-earned dynamic practice and low core strain are required');
 const e=witness(s,p.witnessIndex,BREAKTHROUGH);
 if(!prose(e.details.changedDuringCasting,25,900)||
  !prose(e.details.interferenceCounter,25,900))
  throw Error('A genuine live on-the-fly Circle redesign and countertest must be witnessed');
 const w=hash(e);
 if(l.transitions.some(x=>x.source.witnessHash===w))
  throw Error('The original live reconstruction cannot receive a second roll');
 const minutes=p.minutes??90,mode=Law.arcaneFourth('form',minutes,s.player.attributes.int,s.player.skills.arcana?.rank||0,a.coreStability),mana=mode.energy,stamina=mode.stamina;
 if(!i(s.player.mana,mana,100000)||!i(s.player.stamina,stamina,100000))
  throw Error('The intact three-channel core cannot sustain a real Fourth Circle without reserves');
 const before=s.world.minutes,oldMana=s.player.mana,oldMax=s.player.maxMana,b=candidate(s)?candidateSnapshot(s,l,e,'form'):null;
 s.player.mana-=mana;s.player.stamina-=stamina;
 if(s.table?.combatants?.player)s.table.combatants.player.stamina=s.player.stamina;
 const check=C.check(s,{modifier:mode.modifier,dc:mode.dc,label:'Fourth Circle Dynamic Architecture independent live test'});
 const event=structuredClone(s.log.at(-1));let capacity=null;
 if(check.success){
  const profile=Build.arcaneProfile(4);
  a.circles=4;a.channels=profile.channels;a.structuredMana=profile.mana;
  a.maxComplexity=profile.maxComplexity;a.intake=profile.intake;
  a.loadTolerance=profile.loadTolerance;
  a.preparedCapacity=profile.prepared;a.dynamicGeometry=l.source.design;
  const H=require('./arcane-hollow-crown'),hollow=H.playerAnatomy(s);
  s.player.maxMana=hollow?H.formedCapacity(hollow,4):Math.max(oldMax,profile.mana);
  capacity={oldMana,newMana:s.player.mana,oldMax,newMax:s.player.maxMana,
   channels:profile.channels,maxComplexity:profile.maxComplexity};
 }
 const source={origin:ORIGIN,kind:'fourth-circle-integration',
  minute:before,minutes,witness:e,witnessHash:w,
  manaSpent:mana,staminaSpent:stamina,
  check:structuredClone(check),checkEvent:event,checkEventHash:hash(event),
  roll:check.roll,formed:check.success,pointsAtAttempt:l.points,capacity,...(b?{candidate:candidateFinish(s,b,check)}:{})};
 l.transitions.push({origin:ORIGIN,source,seal:hash(source)});
 E.advance(s,minutes);require('./world').finalizeTime(s,before);
 if(!verify(s))throw Error('Fourth Circle structural source or capacity evidence was changed');
 return {attempted:true,formed:check.success,stage:a.circles,check,
  manaSpent:mana,staminaSpent:stamina,minutes,capacity,
  noInstantSpells:true};
}
function status(s){
 const a=s.player?.arcane,l=s.table?.arcaneArchitecture?.dynamicFourth;
 if((a?.circles||0)<3)return {available:false,circles:a?.circles||0,
  note:'Earn the original three-Circle resonance matrix first'};
 if(!verify(s))throw Error('Arcane dynamic geometry source was changed');
 return {available:a.circles===3,circles:a.circles,
  design:l?.source?.design||null,points:l?.points||0,
  needed:6,strain:l?.strain||0,
  constructed:a.circles>=4,...(candidate(s)?{architecture:l?.architecture??null}:{}),
  noFreeSpell:true,optionalTeacher:true};
}
module.exports={ORIGIN,MAP,PRACTICE,BREAKTHROUGH,REPAIR,
 map,work,repair,complete,status,verify,candidateReplay};
