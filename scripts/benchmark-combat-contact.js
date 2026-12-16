'use strict';
// Benchmark 01: deterministic pre-rework isolated contact stress test.
// Does NOT open a campaign encounter, advance the world, or certify
// independent agency, source-born actors, learned techniques or save replay.
// The original contact owner resolves every committed pair of contacts.
const C=require('../rules/core'),Q=require('../rules/typed-quantity'),B=require('../rules/combat'),
 I=require('../rules/tactical-impact'),Events=require('../rules/tactical-contact-events');
const q=(k,n)=>Q.make(k,String(n)),obs='Actual supported stationary contact and calibrated target tissue for the isolated benchmark.';
const tissue={contactRegion:'forearm contact interface',localCalibration:obs,lightWoundReference:q('impact-work',1000),fieldInjuryCalibration:obs,actualLocalTissueResponseSupported:true,fatalRiskObservation:obs,fatalRiskIndependentlySupported:true};
function prof(force,stroke=20,transfer=500){
 const work=BigInt(force)*BigInt(stroke)*BigInt(transfer)/1000n;
 return {steps:I.tissue(tissue,work,{field:true}),transmitted:q('impact-work',work),targetTissue:tissue};
}
const cases=[{name:'equal simultaneous',forceP:100,forceB:100,timing:'same'},
 {name:'weaker player contact',forceP:50,forceB:100,timing:'same'},
 {name:'player contact first',forceP:100,forceB:100,timing:'player'},
 {name:'early weaker contact',forceP:50,forceB:100,timing:'player'},
 {name:'beast contact first',forceP:100,forceB:100,timing:'beast'}];
function run(seed,config,trace=false){
 const s={mechanicsVersion:2,world:{minutes:480},rngState:seed,log:[]},
 p=B.makeCombatant({name:'Practitioner',toughness:10,defense:12,stamina:8,vigor:1,will:1}),
 b=B.makeCombatant({name:'Training opponent',toughness:10,defense:12,stamina:8,vigor:1,will:1,sapience:3});
 b.attackModifier=4;s.table={combatants:{player:p,beast:b}};
 const pa=prof(config.forceP),ba=prof(config.forceB),rows=[];
 let rounds=0,interrupted=0,hitsP=0,hitsB=0;
 while(rounds<8&&p.status==='ok'&&b.status==='ok'&&p.stamina>=1&&b.stamina>=1){
  rounds++;p.stamina--;b.stamina--; // original ordinary committed action cost
  const z={playerContactAt:q('elapsed',config.timing==='beast'?2000000:1000000),beastContactAt:q('elapsed',config.timing==='player'?2000000:1000000),committedTimingObservation:obs,bothCommittedBeforeEitherContact:true,stationarySupportedContactInterfaces:true,noLaterMovementOrUnresolvedImpulse:true};
  if(config.timing!=='same')z.laterActionSupport={actor:config.timing==='player'?'beast':'player',requiredContactRegion:tissue.contactRegion,observedLocalLoadAndFunctionalInterruption:obs,lightInjuryAtThisRegionInterruptsCurrentAction:true,minimumInterruptingWork:q('impact-work',1000)};
  const prep={player:{check:null},beast:{check:null}};
  const result=Events.resolve(s,{d:{contactSchedule:z,playerAction:{targetTissue:tissue},beastAction:{targetTissue:tissue}},pa,ba,prepared:prep,p,b,modifier:4-B.penalty(p),playerDC:12,beastDC:12,pHarm:{nonlethal:true},bHarm:{nonlethal:true}});
  if(result.interrupted)interrupted++;if(prep.player.check?.success)hitsP++;if(prep.beast.check?.success)hitsB++;
  if(trace)rows.push({round:rounds,elapsed:rounds*4,playerCheck:prep.player.check,beastCheck:prep.beast.check,playerOutcome:result.outcomes.player.result,beastOutcome:result.outcomes.beast.result,playerStamina:p.stamina,beastStamina:b.stamina,playerWounds:[...p.wounds],beastWounds:[...b.wounds],interrupted:result.interrupted?.actor??null,playerStatus:p.status,beastStatus:b.status});
 }
 const endpoint=p.status!=='ok'&&b.status!=='ok'?'both disabled':p.status!=='ok'?'player disabled':b.status!=='ok'?'beast disabled':p.stamina===0&&b.stamina===0?'both exhausted':p.stamina===0?'player exhausted':b.stamina===0?'beast exhausted':'limit';
 return {rounds,interrupted,hitsP,hitsB,endpoint,player:{stamina:p.stamina,wounds:p.wounds,status:p.status},beast:{stamina:b.stamina,wounds:b.wounds,status:b.status},rows};
}
const seeds=Array.from({length:250},(_,i)=>((i+1)*2654435761)>>>0);
const results=cases.map(config=>{
 const runs=seeds.map(seed=>run(seed,config)),sum=k=>runs.reduce((n,x)=>n+x[k],0),counts={};
 for(const x of runs)counts[x.endpoint]=(counts[x.endpoint]||0)+1;
 return {name:config.name,transmitted:[prof(config.forceP).transmitted.value,prof(config.forceB).transmitted.value],steps:[prof(config.forceP).steps,prof(config.forceB).steps],trials:runs.length,avgRounds:sum('rounds')/runs.length,playerHits:sum('hitsP'),beastHits:sum('hitsB'),interruptions:sum('interrupted'),endpoints:counts};
});
console.log(JSON.stringify({baselineSourceRevision:'d502190fe3430879035686221767e6a86003a0ef',seedCount:seeds.length,traceSeed:seeds[0],trace:run(seeds[0],cases[0],true),early:run(seeds[0],cases[2],true),results},null,2));
