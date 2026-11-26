'use strict';
// #189 P2 original Core / First Circle candidate structures. No spell
// licensing, energy stock grant or second body/wounds owner. Geometry is
// original resolved architecture evidence, not a general spell parser.
const Crypto=require('node:crypto'),Core=require('./core'),R=require('./capability-response'),Build=require('./build');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const TARGETS=Object.freeze({
 core:Object.freeze({length:40,essential:'mana-attunement',response:'spellReconstruction'}),
 circle1:Object.freeze({length:100,essential:'core-geometry',response:'spellReconstruction'})
});
const METHODS=['mana-attunement','core-geometry','formulae'];
function spec(target){if(!Object.hasOwn(TARGETS,target))throw Error('Original early Arcane target required');return TARGETS[target];}
function checked(c){
 if(!c||!Number.isInteger(c.roll)||c.roll<1||c.roll>20||!Number.isInteger(c.modifier)||!Number.isInteger(c.dc))throw Error('Invalid original Arcane check');
 const expected=Core.resolvedCheck(c.roll,c.modifier,c.dc);
 if(Object.keys(expected).some(k=>c[k]!==expected[k]))throw Error('Inconsistent original Arcane check');
}
function response(s,target,method,previous,check,actorId='player'){
 const sp=spec(target);checked(check);
 if(!METHODS.includes(method)||!Number.isSafeInteger(previous)||previous<0||previous>sp.length*1000)throw Error('Original Arcane preparation required');
 const score=R.profile(s,sp.response,actorId).score,left=sp.length*1000-previous;
 // Formula study improves understanding, but cannot by itself demonstrate
 // the necessary actual attunement / architectural work. Separate evidence
 // of the relevant successful method remains essential at the rite.
 const q=check.success?[0,600,850,1000][check.progress]:0;
 const relevance=method==='formulae'?500:method===sp.essential?1000:750;
 const corrected=R.correction(left,score,q,relevance,1000);
 const gain=!q?0:method===sp.essential&&left<=check.progress*1000?left:Math.min(left,Math.max(1,corrected));
 return {previous,next:previous+gain,correction:gain,ready:previous+gain===sp.length*1000,
  qualityPermille:q,relevancePermille:relevance,unit:'milli-preparation-point'};
}
function replay(s,target,rows,limit=s.world.minutes){
 const sp=spec(target);if(!Array.isArray(rows)||rows.length>4096)throw Error('Invalid candidate Arcane preparation evidence');
 let next=0,last=-1;const methods=new Set();
 for(const row of rows){
  const a=row?.source;
  if(!a||row.seal!==hash(a)||a.target!==target||!METHODS.includes(a.method)||
   !Number.isInteger(a.started)||a.started<last||!Number.isInteger(a.minutes)||a.minutes<15||a.minutes>480||
   a.started+a.minutes>limit||a.staminaSpent!==Math.ceil(a.minutes/120))throw Error('Unverified original Arcane preparation receipt');
  require('./gm-contextual-dc').verifyPractice(a,12);
  const expected=response(s,target,a.method,next,a.check);
  if(JSON.stringify(expected)!==JSON.stringify(a.response))throw Error('Inconsistent Arcane correction receipt');
  if(a.check.success)methods.add(a.method);
  next=expected.next;last=a.started+a.minutes;
 }
 return {next,methods:[...methods],ready:next===sp.length*1000&&methods.has(sp.essential)&&methods.size>=2,last};
}
function preparation(s,record,target){
 const p=replay(s,target,record.candidateSessions||[]);
 if(record.points!==p.next/1000)throw Error('Original Arcane preparation differs from recorded work');
 return p;
}
function recordPractice(record,{target,method,started,minutes,staminaSpent,check,response,contextualDifficulty}){
 const source={target,method,started,minutes,staminaSpent,check,response,...(contextualDifficulty?{contextualDifficulty}:{})};
 (record.candidateSessions||=[]).push({source,seal:hash(source)});
}
function rite(s,record,{target,check,started,geometry,hollowCrownFormation}){
 checked(check);
 if(!check.success||!preparation(s,record,target).ready)throw Error('Successful original Arcane rite required');
 const source={target,check,started,geometry,preparation:structuredClone(record.candidateSessions),...(hollowCrownFormation?{hollowCrownFormation}:{})};
 return {source,seal:hash(source)};
}

// Candidate player II/III retain original geometry owners and exact
// original numerical laws. Archive actual historical checks before the
// short live log rolls off; no simulated NPC receipt or second reserve.
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function laterLaw(target){return target===2?require('./arcane-shared-original-circle-two'):require('./arcane-shared-original-matrix');}
function laterSnapshot(s,target,minutes,theory){
 const a=s.player.arcane,p=s.player,b=s.table?.combatants?.player;
 if(![2,3].includes(target)||a.circles!==target-1||!b||b.status!=='ok'||b.stamina!==p.stamina||b.ward||
  b.candidateMeridianReinforcement||b.wounds.some(n=>n>0)||p.conditions?.length)
  throw Error('Actual healthy candidate Arcane architecture and canonical body required');
 const root=permanent(s);
 return {target,started:s.world.minutes,minutes,actorId:p.capabilityProfile.grouped.source.actorId,
  predecessor:target===2?s.table.powerPhysiology.arcane.candidateRites[1].seal:root.earnedSecond.sourceSeal,
  location:s.world.location,stabilityBefore:a.coreStability,manaBefore:p.mana,maxManaBefore:p.maxMana,
  staminaBefore:p.stamina,attribute:p.attributes.int,rank:p.skills.arcana.rank,
  rngBefore:s.rngState,theory:structuredClone(theory)};
}
function laterRecord(s,b,attempt,check,rollEvent,formed){
 const a=s.player.arcane,target=b.target,law=laterLaw(target),
  source={...b,attempt:structuredClone(attempt),check:structuredClone(check),rollEvent:structuredClone(rollEvent),
   rngAfter:s.rngState,manaAfter:s.player.mana,maxManaAfter:s.player.maxMana,staminaAfter:s.player.stamina,
   stabilityAfter:a.coreStability,formed,
   formation:formed?structuredClone(s.table.arcaneArchitecture['circle'+target]):null};
 const rows=s.table.powerPhysiology.arcane.candidateLater||(s.table.powerPhysiology.arcane.candidateLater=[]);
 rows.push({source,seal:hash(source)});
}
function laterReplay(s,base,early){
 const a=s.player.arcane,archive=s.table?.powerPhysiology?.arcane?.candidateLater??[],
  H=require('./arcane-hollow-crown'),hollow=H.playerAnatomy(s);
 if(!Array.isArray(archive)||archive.length>1024)throw Error('Invalid candidate later Arcane archive');
 let target=2,points=0,end=early.at(-1)?.source.started+180||0,predecessor=early.at(-1)?.seal,
  counts={2:0,3:0},earned={};
 const need=(v)=>{if(!v)throw Error('Original candidate later Arcane check, resource or formation proof differs');};
 for(const row of archive){
  const x=row?.source,l=laterLaw(target),rec=(target===2?s.table.arcaneCircleRevision:s.table.arcaneMatrixRevision),attempt=rec?.attempts?.[counts[target]];
  need(target<=3&&x&&row.seal===hash(x)&&x.target===target&&x.predecessor===predecessor&&
   x.actorId===s.player.capabilityProfile.grouped.source.actorId&&int(x.started,end,s.world.minutes)&&int(x.minutes,15,480)&&
   x.started+x.minutes<=s.world.minutes&&int(x.attribute,1,30)&&int(x.rank,0,5)&&int(x.rngBefore,1,0xffffffff)&&
   int(x.stabilityBefore,target===2?40:45,100)&&int(x.manaBefore,l.MANA_COST,100000)&&
   int(x.maxManaBefore,x.manaBefore,100000)&&(!hollow||x.maxManaBefore===H.formedCapacity(hollow,target-1))&&
   int(x.staminaBefore,1,100000)&&eq(x.attempt,attempt)&&
   attempt?.startedMinute===x.started&&attempt.location===x.location&&attempt.manaSpent===l.MANA_COST);
  const bonus=x.theory?.bonus??0;
  need(int(bonus,0,4)&&(!x.theory||typeof x.theory==='object'));
  const rng={rngState:x.rngBefore},roll=Core.die(rng),check={dice:[roll],...Core.resolvedCheck(roll,
   Math.floor((x.attribute-10)/2)+2*x.rank+l.stabilityBonus(x.stabilityBefore)+bonus,l.DC)};
  const gained=l.earned(check),newPoints=Math.min(l.REQUIRED,points+gained),formed=newPoints===l.REQUIRED,
   stamina=target===3?l.staminaCost(x.minutes):0,stability=l.stabilityAfter(x.stabilityBefore,check);
  need(eq(x.check,check)&&x.rngAfter===rng.rngState&&x.rollEvent?.type==='roll'&&eq(x.rollEvent.details,check)&&
   x.rollEvent.day===require('../engine').day({world:{minutes:x.started}})&&x.rollEvent.time===require('../engine').clock({world:{minutes:x.started}})&&
   x.manaAfter===x.manaBefore-l.MANA_COST&&x.stabilityAfter===stability&&
   (check.degree==='severe failure'||x.staminaAfter===x.staminaBefore-stamina)&&
   x.formed===formed&&x.maxManaAfter===(formed?(hollow?H.formedCapacity(hollow,target):Math.max(x.maxManaBefore,Build.arcaneProfile(target).mana)):x.maxManaBefore)&&
   (target===2?attempt.result===check.degree&&attempt.earnedIntegrity===gained&&attempt.stabilityAfter===stability&&eq(attempt.theoreticalGuidance,x.theory):
    attempt.degree===check.degree&&attempt.roll===roll&&attempt.earned===gained&&attempt.staminaSpent===stamina));
  counts[target]++;points=newPoints;end=x.started+x.minutes;
  if(formed){
   const f=x.formation,actual=s.table.arcaneArchitecture?.['circle'+target];
   need(f&&eq(f,actual)&&f.number===target&&f.completedMinute===end&&f.structuredMana===Build.arcaneProfile(target).mana&&
    (target===2?f.channelCount===2&&f.integratedDesign===attempt.design&&f.attemptCount===counts[target]&&f.noNewSpellGranted===true:
     f.channels===3&&f.matrixGeometry===attempt.design&&f.integrity===l.integrity(check.margin,counts[target],stability)&&f.noAutomaticSpells===true&&
     f.secondCircleHash===hash(s.table.arcaneArchitecture.circle2))&&
    rec.completed===true&&rec.progress===l.REQUIRED&&counts[target]===rec.attempts.length);
   const quality=target===2?stability:f.integrity;
   need(int(quality,1,100));
   earned[target]={sourceSeal:row.seal,completedMinute:end,quality,formation:structuredClone(f),noAutomaticSpell:true};
   const deltas=target===2?{force:1000,speed:375,latency:-150,impactTolerance:2000}:{force:5000,speed:875,latency:-175,impactTolerance:8000};
   for(const [k,v] of Object.entries(deltas))base.relativePermille[k]+=Math.trunc(v*quality/100);
   base.earnedEarlyStructures.push('circle'+target);
   predecessor=row.seal;target++;points=0;
  }else need(x.formation===null);
 }
 for(const n of [2,3]){
  const r=n===2?s.table.arcaneCircleRevision:s.table.arcaneMatrixRevision;
  if(r)need(Array.isArray(r.attempts)&&r.attempts.length===counts[n]&&
   (earned[n]?r.completed===true:r.completed!==true&&r.progress===(n===target?points:0)));
 }
 need(a.circles<2?!earned[2]:!!earned[2]);
 need(a.circles<3?!earned[3]:!!earned[3]);
 if(a.circles>=2){
  const profile=Build.arcaneProfile(a.circles);
  need(a.channels===profile.channels&&a.structuredMana===profile.mana&&a.maxComplexity===profile.maxComplexity&&a.intake===profile.intake&&
   a.loadTolerance===profile.loadTolerance&&a.preparedCapacity===profile.prepared&&
   (hollow?s.player.maxMana===H.formedCapacity(hollow,a.circles):s.player.maxMana>=profile.mana));
  if(earned[3])need(a.matrixGeometry===earned[3].formation.matrixGeometry&&a.matrixIntegrity===earned[3].formation.integrity);
 }
 return {...base,...(earned[2]?{earnedSecond:earned[2]}:{}),...(earned[3]?{earnedMatrix:earned[3]}:{}),
  ...(earned[2]?{laterCalibration:'candidate-D14-signed-increment-v1'}:{})};
}


const LATTICE='candidate-player-circle-lattice-stabilisation-v2',
 LATTICE_WITNESS='gm-witnessed-player-three-circle-feedback-v2';
const obs=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function latticeWitness(s,w,minute,location,matrix){
 const d=w?.details,E=require('../engine');
 return w?.type==='story'&&obs(w.text)&&d?.origin===LATTICE_WITNESS&&
  d.actorId===s.player.capabilityProfile.grouped.source.actorId&&d.location===location&&
  w.day===E.day({world:{minutes:minute}})&&w.time===E.clock({world:{minutes:minute}})&&
  d.matrixFormationSeal===matrix.sourceSeal&&d.channels===3&&
  ['actualThreeChannelFeedback','actualInterferenceCountertest','actualSafeIsolationAndReturn'].every(k=>obs(d[k]))&&
  d.noNewCircleOrSpell===true;
}
function latticeReplay(s,matrix){
 const rows=s.table?.powerPhysiology?.arcane?.candidateLatticeFeedback;
 if(rows===undefined)return null;
 const fail=()=>{throw Error('Original candidate Circle-Lattice feedback proof differs');};
 if(!matrix||!Array.isArray(rows)||rows.length===0||rows.length>480)fail();
 const Law=require('./higher-architecture-shared-original-law'),Web=require('./meridian-web-capability'),
  score=R.profile(s,'concurrentMana').score;
 let points=0,last=matrix.completedMinute,earned=null;const seen=new Set();
 for(const row of rows){
  const x=row?.source;
  if(!x||row.seal!==hash(x)||x.origin!==LATTICE||earned||!int(x.minute,last,s.world.minutes)||x.minutes!==15||
   x.minute+15>s.world.minutes||!int(x.intelligence,1,30)||!int(x.rank,0,5)||!int(x.stabilityBefore,45,100)||
   !int(x.rngBefore,1,0xffffffff)||!latticeWitness(s,x.witness,x.minute,x.location,matrix)||
   x.witnessHash!==hash(x.witness)||seen.has(x.witnessHash))fail();
  const law=Law.arcaneFourth('practice',15,x.intelligence,x.rank,x.stabilityBefore),
   rng={rngState:x.rngBefore},roll=Core.die(rng),check={dice:[roll],...Core.resolvedCheck(roll,law.modifier,law.dc)},
   response=Web.response(points,3,check,score),
   after=Law.arcaneState(4,'practice',0,0,x.stabilityBefore,check);
  if(!eq(x.check,check)||x.rngAfter!==rng.rngState||!eq(x.rollEvent?.details,check)||x.rollEvent?.type!=='roll'||
   x.rollEvent.day!==x.witness.day||x.rollEvent.time!==x.witness.time||
   !int(x.manaBefore,law.energy,100000)||!int(x.staminaBefore,law.stamina,100000)||
   x.manaSpent!==law.energy||x.staminaSpent!==law.stamina||x.manaAfter!==x.manaBefore-law.energy||
   x.staminaAfter!==x.staminaBefore-law.stamina||x.stabilityAfter!==after.stability||
   x.score!==score||!eq(x.response,response)||x.localFeedbackStrain!==after.strain)fail();
  points=response.next;last=x.minute+15;seen.add(x.witnessHash);
  if(points===3000)earned={name:'Circle-Lattice Stabilisation',after:3,completedMinute:last,sourceSeals:[matrix.sourceSeal,...rows.filter(r=>r.source.minute<=x.minute&&r.source.check.success).map(r=>r.seal)],scope:{channels:3,matrixFormationSeal:matrix.sourceSeal}};
 }
 return {points:points/1000,required:3,earned,noNewCircleOrSpell:true};
}
function latticeWork(s,{witnessIndex,...extra}={}){
 return Core.atomic(s,t=>{
  const E=require('../engine'),p=t.player,a=p.arcane,b=t.table?.combatants?.player,
   Law=require('./higher-architecture-shared-original-law'),Web=require('./meridian-web-capability'),minute=t.world.minutes;
  if(t.mechanicsVersion!==2||Object.keys(extra).length||a.circles!==3||t.table?.arcaneArchitecture?.dynamicFourth||t.battle||t.encounter||t.table?.activeTacticalPursuit||
   !int(witnessIndex,0,t.log.length-1)||!b||b.status!=='ok'||b.stamina!==p.stamina||b.ward||
   b.candidateMeridianReinforcement||b.wounds.some(n=>n>0)||p.conditions?.length||!int(a.coreStability,45,100))
   throw Error('Actual safe Third Circle matrix is required for feedback stabilisation');
  const root=permanent(t),matrix=root.earnedMatrix,prior=root.circleLattice,w=structuredClone(t.log[witnessIndex]);
  if(prior?.earned||!matrix||!latticeWitness(t,w,minute,t.world.location,matrix)||
   (t.table.powerPhysiology.arcane.candidateLatticeFeedback||[]).some(x=>x.source.witnessHash===hash(w))||
   (t.table.powerPhysiology.arcane.candidateLatticeFeedback||[]).length>=480)
   throw Error('A new current three-channel matrix feedback countertest is required');
  const law=Law.arcaneFourth('practice',15,p.attributes.int,p.skills.arcana.rank,a.coreStability),
   score=R.profile(t,'concurrentMana').score;
  if(p.mana<law.energy||p.stamina<law.stamina)throw Error('Insufficient actual Mana or Stamina for lattice feedback');
  const x={origin:LATTICE,minute,minutes:15,location:t.world.location,witness:w,witnessHash:hash(w),
   intelligence:p.attributes.int,rank:p.skills.arcana.rank,stabilityBefore:a.coreStability,rngBefore:t.rngState,
   manaBefore:p.mana,staminaBefore:p.stamina,manaSpent:law.energy,staminaSpent:law.stamina,score};
  p.mana-=law.energy;p.stamina-=law.stamina;b.stamina=p.stamina;
  x.check=Core.check(t,{modifier:law.modifier,dc:law.dc,label:'Original three-Circle matrix feedback stabilisation'});
  x.rollEvent=structuredClone(t.log.at(-1));x.rngAfter=t.rngState;
  x.response=Web.response(Math.round((prior?.points??0)*1000),3,x.check,score);
  const after=Law.arcaneState(4,'practice',0,0,a.coreStability,x.check);
  a.coreStability=after.stability;x.localFeedbackStrain=after.strain;
  x.stabilityAfter=a.coreStability;x.manaAfter=p.mana;x.staminaAfter=p.stamina;
  (t.table.powerPhysiology.arcane.candidateLatticeFeedback||=[]).push({source:x,seal:hash(x)});
  require('./earned-practice').award(t,{skill:'arcana',check:x.check,risky:true});
  E.advance(t,15);require('./world').finalizeTime(t,minute);require('./unified').sync(t,{source:'legacy'});
  const result=permanent(t).circleLattice;
  return {check:x.check,manaSpent:x.manaSpent,staminaSpent:x.staminaSpent,minutes:15,...result};
 });
}

function matrixRoot(s){
 if(s?.mechanicsVersion!==2)throw Error('Isolated candidate Arcane physiology required');
 require('./character').candidatePhenotype(s);
 const a=s.player.arcane,rows=s.table?.powerPhysiology?.arcane?.candidateRites||[];
 if(!a||(a.coreIgnited!==undefined&&typeof a.coreIgnited!=='boolean')||![0,1,2,3,4,5,6,7,8,9].includes(a.circles)||a.circles&&!a.coreIgnited||
  !Array.isArray(rows)||rows.length!==(a.coreIgnited?1+Math.min(a.circles,1):0))throw Error('Original earned early Arcane rites required');
 const targets=['core','circle1'];let prior=-1;
 for(let i=0;i<rows.length;i++){
  const row=rows[i],x=row?.source;
  if(!x||row.seal!==hash(x)||x.target!==targets[i]||!Number.isInteger(x.started)||
   x.started<prior||x.started+180>s.world.minutes||!x.check.success)throw Error('Invalid original Arcane rite');
  checked(x.check);
  const p=replay(s,x.target,x.preparation,x.started);
  if(!p.ready||x.preparation[0].source.started<prior)throw Error('Unverified earned Arcane anatomy');
  const h=s.table.disciplineTraining?.arcane?.history?.find(h=>h.target===x.target);
  if(!h||h.quality!==x.check.degree||h.change!==(i?'First Circle constructed; '+x.geometry:'Mana Core ignited, no Circle yet'))
   throw Error('Missing original Arcane history');
  if(i===0&&x.geometry!=='seeded core'||i===1&&(typeof x.geometry!=='string'||x.geometry.trim().length<10||x.geometry!==a.geometry))
   throw Error('Original Arcane geometry mismatch');
  prior=x.started+180;
 }
 if(rows.length){
  const b=Build.arcaneProfile(a.circles);
  if(a.structuredMana!==b.mana||(!a.circles&&a.geometry!=='seeded core')||
   (a.circles&&(a.channels!==b.channels||a.maxComplexity!==b.maxComplexity)))
   throw Error('Original Arcane capacity or channels conflict with earned structure');
 }
 const hollowCrown=require('./arcane-hollow-crown').verifyFormation(s,rows);
 const result=laterReplay(s,relativeFromRites(rows),rows),lattice=latticeReplay(s,result.earnedMatrix);
 return {...result,...(lattice?{circleLattice:lattice}: {}),...(hollowCrown?{hollowCrown}: {})};
}
function permanent(s){
 const base=matrixRoot(s);
 const fourth=require('./arcane-dynamic-architecture').candidateReplay(s,base);
 const root=require('./arcane-higher-circles').candidateReplay(s,fourth);
 if(s.table?.arcaneArchitecture?.candidateStructuralControl!==undefined)require('./arcane-structural-control').verify(s,root);
 else if(root.hollowCrown&&s.table?.candidateHollowCrownAmbientSupply!==undefined)
  require('./arcane-hollow-crown').verifyControlDeliveries(s,[]);
 return root;
}
// Identical permanent structural response for PC and independently earned NPC rites.
function relativeFromRites(rows){
 const keys=['force','speed','acceleration','latency','impactTolerance','endurance','recovery','processing','sense','senescence'];
 const base=[1000,1000,1000,1000,1000,1000,1000,1000,1000,1000],
 core=[2000,1250,1250,850,2000,2000,1300,1200,1200,950],
 first=[3000,1625,2000,700,4000,3000,1600,1800,1500,850];
 const q=x=>({exceptional:1000,strong:850,success:650})[x?.source.check.degree]||0;
 const relativePermille=Object.fromEntries(keys.map((k,i)=>[k,base[i]+Math.trunc((core[i]-base[i])*q(rows[0])/1000)+Math.trunc((first[i]-core[i])*q(rows[1])/1000)]));
 return {version:2,system:'arcane',earnedEarlyStructures:rows.map(x=>x.source.target),relativePermille,
  absoluteMeasurements:null,independentOfCurrentMana:true,notASecondWoundOrResourcePool:true};
}
function permanentNpc(s,p){
 if(s.mechanicsVersion!==2||!require('./independent-original-discipline-preparation').verify(s,p))
  throw Error('Original independently earned Arcane proof required');
 if(p.originalArcaneCircleTwo!==undefined&&!require('./independent-original-arcane-circle-two').verify(s,p))throw Error('Unverified independent Second Circle proof');
 if(p.originalArcaneMatrix!==undefined&&!require('./independent-original-arcane-matrix-three').verify(s,p))throw Error('Unverified independent Matrix proof');
 if(p.originalArcaneHigherArchitecture&&!require('./independent-original-higher-architectures').verify(s,p,'arcane'))throw Error('Unverified original higher architecture');
 return historicalNpc(p,s.world.minutes);
}
function historicalNpc(p,minute){
 const rows=(p.originalEarlyDisciplinePreparation?.arcane?.sessions||[]).filter(x=>['ignited','circle-formed'].includes(x.source.outcome)&&require('./independent-physical-projection').completed(x,minute));
 if(!rows.length)return null;
 const base={...relativeFromRites(rows),sourceSeal:rows.at(-1).seal,privateToGM:true},Later=require('./independent-later-physical-projection');
 return {...Later.extendHigher(Later.extendThird(Later.extend(base,Later.arcane(p,minute),'arcane',rows.at(-1).seal),Later.matrix(p,minute),'arcane'),Later.higher(p,'arcane',minute),'arcane'),intermediateStages:require('./arcane-architecture-depth').intermediates(p,minute)};
}
module.exports=Object.freeze({response,preparation,recordPractice,rite,permanent,permanentNpc,historicalNpc,relativeFromRites,matrixRoot,laterSnapshot,laterRecord,LATTICE,LATTICE_WITNESS,latticeWork});
