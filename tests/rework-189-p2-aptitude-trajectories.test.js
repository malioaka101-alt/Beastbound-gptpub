'use strict';
// #189 P2: actual founder-owned potential contrast. Three fixed synthetic
// identities, same original seed/environment and controlled mundane skill.
// No seed or potential selection is a player action or a live campaign reroll.
const A=require('node:assert/strict'),N=require('../scripts/new-campaign'),D=require('../rules/disciplines'),
 M=require('../rules/meridian-early-capability'),R=require('../rules/capability-response'),
 U=require('../rules/unified'),W=require('../rules/world'),E=require('../engine');
const options={seed:912433101,mode:'guided',homeRegion:'morrowfen_basin',age:18,path:'undecided',startLocation:'crossing'};
function fixture(index){return N.createIsolatedCandidate({...options,slug:'rework_aptitude_'+index}).state;}
function calibration(index,expected){
 const s=fixture(index),profile=R.profile(s,'fineGate');
 A.equal(profile.score,expected);
 A.equal(s.player.meridian.stage,0);
 A.ok(Object.values(M.permanent(s).relativePermille).every(x=>x===1000));
 const seal=s.player.capabilityProfile.grouped.seal;
 // Controlled matched competence, rather than a claim of prior earned skill.
 s.player.attributes.wis=30;s.player.skills.cultivation.rank=5;
 let sessions=0,failed=0,first=null,minutes=0,staminaSpent=0,attempts=0;
 function prepare(){
  for(let i=0;i<240;i++){
   if(s.player.stamina<=1||s.table.combatants.player.wounds.some(n=>n>0))U.sleep(s,{hours:8});
   const before=s.world.minutes,stock=s.player.stamina;
   const out=D.practice(s,{system:'meridian',method:sessions%2?'tissue':'breath',minutes:15});
   sessions++;minutes+=15;staminaSpent+=out.staminaSpent;
   A.equal(s.world.minutes,before+15);
   A.equal(out.staminaSpent,1);A.equal(s.player.stamina,stock-1);
   A.equal(out.check.modifier,20);
   A.equal(out.capabilityResponse.next,R.earlyMeridian(out.capabilityResponse.previous,40,out.check,expected).next);
   A.equal(s.player.meridian.stage,0);
   if(!first)first=structuredClone(out);
   const r=s.table.disciplineTraining.meridian,p=M.preparation(s,r,'foundation');
   if(p.ready&&p.methods.length>=2)return;
  }
  A.fail('Actual successful work must allow Foundation at every aptitude');
 }
 prepare();
 const initialPreparation=sessions;
 for(let i=0;i<12;i++){
  const before=s.world.minutes,qi=s.player.qi,stock=s.player.stamina;
  const out=D.breakthrough(s,{system:'meridian',insightSpent:Math.min(2,s.player.insightPoints)});
  attempts++;minutes+=180;A.equal(s.world.minutes,before+180);
  if(out.check.success){
   A.equal(s.player.meridian.stage,1);A.equal(s.player.qi,qi);A.equal(s.player.stamina,stock);
   A.deepEqual(M.permanent(s).earnedEarlyStructures,['foundation']);
   A.equal(s.player.capabilityProfile.grouped.seal,seal);
   return {score:expected,first,initialPreparation,sessions,failed,attempts,minutes,staminaSpent,
    quality:out.check.degree,force:M.permanent(s).relativePermille.force};
  }
  failed++;A.equal(s.player.meridian.stage,0);
  W.advance(s,out.retryAfterDay-Math.floor(s.world.minutes/1440));
  if(!M.preparation(s,s.table.disciplineTraining.meridian,'foundation').ready)prepare();
 }
 A.fail('Actual original Foundation rite must remain attainable');
}
const low=calibration(184,1200),mid=calibration(175,5000),high=calibration(126,9000);
A.deepEqual(low.first.check,mid.first.check);A.deepEqual(mid.first.check,high.first.check);
A.equal(low.first.check.success,true);
A.ok(low.first.capabilityResponse.correction<mid.first.capabilityResponse.correction);
A.ok(mid.first.capabilityResponse.correction<high.first.capabilityResponse.correction);
A.ok(low.initialPreparation>mid.initialPreparation&&mid.initialPreparation>high.initialPreparation);
// Record genuine unmodified novice initial attempts separately: no claim of
// full novice reachability, no manufactured success or predetermined result.
const novice=fixture(175),natural=structuredClone(novice.player.attributes),
 rank=novice.player.skills.cultivation.rank,initial=novice.world.minutes;
const out=D.practice(novice,{system:'meridian',method:'breath',minutes:15});
A.equal(out.check.modifier,Math.floor((natural.wis-10)/2)+2*rank);
A.equal(novice.world.minutes,initial+15);A.equal(novice.player.meridian.stage,0);
A.equal(out.capabilityResponse.next,R.earlyMeridian(0,40,out.check,5000).next);
A.deepEqual(novice.player.attributes,natural);
A.equal(novice.player.skills.cultivation.rank,rank);
A.equal(novice.player.capabilityProfile.grouped.potential.meridianBreadth,5);
A.throws(()=>E.exportGame(novice),/Unsupported mechanics version/);
const result=[low,mid,high].map(({first,...x})=>({...x,firstCorrection:first.capabilityResponse.correction,firstRoll:first.check.roll,firstDC:first.check.dc}));
console.log('P2 genuine aptitude contrast PASS: '+JSON.stringify(result)+'; natural novice first actual check '+JSON.stringify({wis:natural.wis,rank,degree:out.check.degree,correction:out.capabilityResponse.correction}));
