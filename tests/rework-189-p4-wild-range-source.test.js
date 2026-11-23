'use strict';
// A real original animal elects reposition from its OWN RNG. No test may
// select the animal's action, initial distance or movement amount.
const test=require('node:test'),A=require('node:assert/strict'),
 E=require('../engine'),N=require('../scripts/new-campaign'),
 Opening=require('../scripts/gm-campaign-opening'),
 World=require('../rules/world'),U=require('../rules/unified'),
 Wild=require('../world/wild-lives');
const Crypto=require('node:crypto'),
 hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');

function realReposition(){
 for(let seed=983001;seed<983641;seed++){
  const s=N.createIsolatedCandidate({seed,slug:'p4_real_wild_reposition_'+seed,
   mode:'guided',age:18,path:'undecided',startLocation:'forest'}).state;
  Opening.apply(s,{locationId:'forest',
   scene:'An ordinary Copperwood woodland path opens onto the natural treeline, where no particular wild creature has yet been located.',
   focus:'Observe free woodland wildlife',weather:'Clear and quiet',
   hour:9,minute:0});
  const before=s.world.minutes,meeting=E.exploreIsolatedCandidate(s);
  World.finalizeTime(s,before);U.sync(s,{source:'legacy'});
  if(!meeting.ok||!s.encounter||s.encounter.threat)continue;
  const b=s.beasts[s.encounter.beastId];
  if(E.SPECIES[b.species].intelligence==='sapient'||
   /terrified|panicked|hostile|fleeing/i.test(b.mood))continue;
  const origin=s.log.findLast(x=>x.type==='encounter'&&
   x.details?.beastId===b.id&&x.details?.origin===Wild.SOURCE);
  if(!origin||!Number.isInteger(origin.details.distanceMetres))continue;
  const original=origin.details.distanceMetres,firstRng=s.rngState;
  const watch=Wild.watch(s);
  A.equal(s.rngState,firstRng,'The animal does not spend the player RNG');
  if(watch.observedAction!=='reposition')continue;
  return {s,b,origin,original,watch,seed};
 }
 return null;
}
test('the independently moving wild animal retains witnessed distance across a real next action',()=>{
 const found=realReposition();
 A.ok(found,'A true non-sapient original animal should independently choose to reposition among actual seeded worlds');
 const {s,b,original,seed}=found,firstRange=s.encounter.originalRangeRepositions[0],
  oldLogLength=s.log.length,changed=Math.min(24,original+3);
 A.equal(s.encounter.distanceMetres,changed);
 A.equal(firstRange.source.distanceBeforeMetres,original);
 A.equal(firstRange.source.distanceAfterMetres,changed);
 A.equal(firstRange.source.individualLifeSourceHash,b.individualLife.sourceHash);
 A.equal(firstRange.seal,hash(firstRange.source));
 A.equal(firstRange.source.rngAfter,b.individualLife.rngState);
 A.equal(Wild._debug.replayMeasuredWildRange(s,b,found.origin,s.encounter),true);
 A.equal(Wild.currentVerifiedWild(s,b.id),true);
 A.equal(Wild.status(s).knownDistanceMetres,changed);
 // The observed movement remains a genuine valid encounter even after
 // independently giving room; it never creates a closer/owned creature.
 const room=Wild.giveSpace(s);
 A.equal(room.gesture,'give_space');
 A.equal(room.noAssumedConsent,true);
 A.equal(b.owner,null);
 A.equal(s.player.partnerIds.includes(b.id),false);
 if(s.encounter)A.equal(Wild.currentVerifiedWild(s,b.id),true);
 A.ok(s.log.length>=oldLogLength);
 console.log('Repositioned original free animal source PASS:',
  JSON.stringify({seed,fromMetres:original,toMetres:changed,
   roomResponse:room.response,animalRngNotPlayerRng:true}));
});
test('forged distance, dropped chronology and resealed animal-choice changes are rejected',()=>{
 const found=realReposition();A.ok(found);
 const {s,b,origin}=found;
 const badDistance=structuredClone(s);
 badDistance.encounter.distanceMetres++;
 A.equal(Wild.currentVerifiedWild(badDistance,b.id),false);
 A.throws(()=>Wild._debug.originalEncounter(badDistance),
  /replayable witnessed reposition chronology/);
 const removed=structuredClone(s);
 delete removed.encounter.originalRangeRepositions;
 A.equal(Wild.currentVerifiedWild(removed,b.id),false);
 const fabricated=structuredClone(s),entry=fabricated.encounter.originalRangeRepositions[0];
 entry.source.rngAfter=(entry.source.rngAfter^0x10000)>>>0;
 entry.seal=hash(entry.source);
 A.equal(Wild.currentVerifiedWild(fabricated,b.id),false);
 const fakeWitness=structuredClone(s);
 fakeWitness.encounter.originalRangeRepositions[0].originalObservation.noBondAward=false;
 A.equal(Wild.currentVerifiedWild(fakeWitness,b.id),false);
 A.equal(Wild.currentVerifiedWild(s,b.id),true);
 A.equal(Wild._debug.replayMeasuredWildRange(s,b,origin,s.encounter),true);
});
test('old v1 animal distance remains strict and unchanged',()=>{
 const s=E.newGame({seed:811100,path:'undecided'});
 A.equal(E.dispatch(s,'travel forest').ok,true);
 let found=false;
 for(let i=0;i<45;i++){
  A.equal(E.dispatch(s,'explore').ok,true);
  const b=s.beasts[s.encounter.beastId];
  if(!s.encounter.threat&&E.SPECIES[b.species].intelligence!=='sapient'&&
   !/terrified|panicked|hostile|fleeing/i.test(b.mood)){found=true;break;}
  A.equal(E.dispatch(s,'leave').ok,true);
 }
 A.equal(found,true);
 const origin=s.encounter.distanceMetres;
 s.encounter.distanceMetres=Math.min(24,origin+3);
 A.equal(Wild.currentVerifiedWild(s,s.encounter.beastId),false);
 A.equal(s.encounter.originalRangeRepositions,undefined);
});
