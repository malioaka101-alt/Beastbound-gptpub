'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),
 Crypto=require('node:crypto'),E=require('../engine'),
 New=require('../scripts/new-campaign'),
 Opening=require('../scripts/gm-campaign-opening'),
 Wild=require('../world/wild-lives'),
 World=require('../rules/world'),
 Unified=require('../rules/unified');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
test('an original beast independently repositions and keeps the same witnessed identity, true changed range and personal RNG',()=>{
 let found=null,examined=0;
 for(let seed=981101;seed<981501&&!found;seed++){
  const s=New.createIsolatedCandidate({seed,slug:'p4_wild_range_'+seed,
   mode:'guided',age:18,path:'undecided',startLocation:'forest'}).state;
  Opening.apply(s,{locationId:'forest',
   scene:'A lone traveller watches the Copperwood forest path for independent wild animals, without offering food or asking for a bond.',
   focus:'Observe ordinary wild animals',weather:'Clear morning',hour:9,minute:0});
  const firstMinute=s.world.minutes,initialPlayerDie=s.rngState,
   meet=E.exploreIsolatedCandidate(s);
  World.finalizeTime(s,firstMinute);Unified.sync(s,{source:'legacy'});
  if(!meet.ok||!s.encounter||s.encounter.threat)continue;
  const b=s.beasts[s.encounter.beastId];
  if(E.SPECIES[b.species]?.intelligence==='sapient')continue;
  const sighting=s.log.filter(x=>x.type==='encounter'&&x.details?.beastId===b.id).at(-1);
  if(!sighting||!Number.isInteger(sighting.details.distanceMetres))continue;
  examined++;
  const initial=sighting.details.distanceMetres,
   watchStart=s.world.minutes,
   watch=Wild.watch(s);
  if(watch.observedAction!=='reposition')continue;
  assert.equal(watch.watched,true);
  assert.equal(s.encounter.distanceMetres,Math.min(24,initial+3));
  const q=s.encounter.originalRangeRepositions[0],
   life=b.individualLife;
  assert.equal(q.source.distanceBeforeMetres,initial);
  assert.equal(q.source.distanceAfterMetres,s.encounter.distanceMetres);
  assert.equal(q.source.worldMinute,watchStart);
  assert.equal(q.source.individualLifeSourceHash,life.sourceHash);
  assert.equal(q.source.originalEncounterHash,hash(sighting));
  assert.equal(q.seal,hash(q.source));
  assert.equal(Wild._debug.replayWatchAction(q.source),true);
  assert.equal(Wild._debug.replayMeasuredWildRange(s,b,sighting,s.encounter),true);
  assert.equal(q.originalObservation.rangeRepositionSeal,q.seal);
  assert.equal(q.originalObservation.action,'reposition');
  assert.equal(Wild.currentVerifiedWild(s,b.id),true);
  const rotated=structuredClone(s),earlier=rotated.beasts[b.id].individualLife;
  earlier.witnessed=earlier.witnessed.filter(x=>x.rangeRepositionSeal!==q.seal);
  assert.equal(Wild.currentVerifiedWild(rotated,b.id),true,
   'Rolling a bounded private recent-observation window must not erase a signed historical range witness');
  const lostArchive=structuredClone(rotated);
  delete lostArchive.encounter.originalRangeRepositions[0].originalObservation;
  assert.equal(Wild.currentVerifiedWild(lostArchive,b.id),false,
   'A previous range cannot survive without its actual archived independent animal observation');
  const status=Wild.status(s);
  assert.equal(status.knownDistanceMetres,s.encounter.distanceMetres);
  const actualRng=life.rngState,actualPlayerDie=s.rngState;
  assert.notEqual(actualPlayerDie,initialPlayerDie,'Original player encounter d20 already occurred');
  const changed=structuredClone(s);
  changed.encounter.originalRangeRepositions[0].source.distanceAfterMetres++;
  changed.encounter.originalRangeRepositions[0].seal=
   hash(changed.encounter.originalRangeRepositions[0].source);
  assert.equal(Wild.currentVerifiedWild(changed,b.id),false,
   'Resealed invented distance is not the original animal choice');
  assert.throws(()=>Wild.status(changed),
   /animal current distance requires its own replayable witnessed reposition chronology/);
  const forgedRange=structuredClone(s);
  forgedRange.encounter.distanceMetres=initial;
  assert.equal(Wild.currentVerifiedWild(forgedRange,b.id),false,
   'Current range cannot be reset to first sighting after real movement');
  const overLimit=structuredClone(s);
  overLimit.encounter.originalRangeRepositions=[...Array(18)].map(()=>q);
  assert.equal(Wild.currentVerifiedWild(overLimit,b.id),false,
   'Fabricated multiple source entries are not a real movement chronology');
  const forgedPersonalChoice=structuredClone(s);
  forgedPersonalChoice.encounter.originalRangeRepositions[0].source.rngAfter=1;
  forgedPersonalChoice.encounter.originalRangeRepositions[0].seal=
   hash(forgedPersonalChoice.encounter.originalRangeRepositions[0].source);
  assert.equal(Wild.currentVerifiedWild(forgedPersonalChoice,b.id),false,
   'Outer seal cannot substitute for individual RNG replay');
  const space=Wild.giveSpace(s);
  assert.equal(space.gesture,'give_space');
  assert.equal(space.noAssumedConsent,true);
  assert.equal(space.noWoundTreatmentOrAnimalAgreement,true);
  assert.equal(life.rngState!==actualRng||space.response==='unchanged',true);
  assert.equal(s.rngState,actualPlayerDie,'No new player roll for giving actual range-respecting space');
  found={seed,examined,firstMetres:initial,
   independentlyMovedMetres:q.source.distanceAfterMetres,
   actuallyObserved:watch.observedAction,
   resealedChoiceAndRangeForgeriesRejected:true,
   noFakeRetreatOrConsent:true};
 }
 assert.ok(found,'Original world seed must produce a genuinely independently repositioning animal');
 console.log('P4 original source-replayed wild range PASS: '+JSON.stringify(found));
});
test('an unsourced changed range cannot be accepted on old original wildlife sighting',()=>{
 const sample={details:{distanceMetres:8}};
 const animal={id:'beast_1',species:'fenfox',individualLife:null};
 assert.equal(Wild._debug.replayMeasuredWildRange({
  mechanicsVersion:2,world:{minutes:700}},animal,sample,{
   distanceMetres:11,originalRangeRepositions:[{source:{},seal:'made_up'}]
  }),false);
 assert.equal(Wild._debug.replayWatchAction({
  origin:'original-independent-wild-range-reposition-v2',
  rngBefore:1,rngAfter:2,stressed:false,hungry:false,tired:false,
  forageAvailable:true,disposition:'curious'
 }),false);
});
