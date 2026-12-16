'use strict';
// P4 real original native companion Energy and opposing sightline check.
// The prior light consent contract uses the v1 public owner in a disposable
// source fixture. Its staged original receipt is NOT a live-v2 migration or
// a claim that a second campaign lived the same continuous history.
const A=require('node:assert/strict'),Crypto=require('node:crypto'),
 E=require('../engine'),N=require('../scripts/new-campaign'),R=require('../rules'),
 W=require('../rules/world'),U=require('../rules/unified'),C=require('../rules/core'),
 Q=require('../rules/typed-quantity'),Encounter=require('../rules/encounter'),
 Actions=require('../rules/tactical-actions'),Request=require('../rules/tactical-request'),
 Agency=require('../rules/combat-agency'),Provenance=require('../rules/combat-provenance'),
 Partner=require('../rules/tactical-partner-support'),D=require('../rules/situational-difficulty');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const tissue={contactRegion:'The original limited opposing animal limb reaches the actual near-field human surface.',
 localCalibration:'Only this observed conservative short surface action is physically modelled in the moment.',
 lightWoundReference:Q.make('impact-work','20000')};
const move={force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),
 reachBeyondSurface:Q.make('distance','500'),transferPermille:500,
 individualActionCalibration:'The current animal body uses a witnessed short natural limb action with supported local movement.',
 contactSurfaceObservation:'The original near-field supported surface remains in range for the independently acting wild creature.',
 noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,targetTissue:tissue};
const moment={
 originalPrismFlickerObserved:true,effectBeforeOpposingContact:true,
 noBlindnessOrDamageOrExtraDurationAssumed:true,
 locallyObservedLightAndSightline:'The observed Glasswing Skimmer refracts brief prismatic light across the opposing contact sightline before contact.'
};
const visibility={version:2,
 observation:'The individually observed native light briefly obscures the currently moving opposing animal contact line, without implying blindness.',
 factors:[{axis:'visibility',level:'substantial-obstacle',
  reason:'The actual witnessed prismatic light interrupts the opposing direct near-field sightline during this one brief attempt.'}]};
function witness(z,companion,kind='guard',withPrism=true){
 const view=Encounter.sceneStatus(z).tactical,o=z.battle.tacticalOpening.source;
 const d={
  origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:z.world.location,
  openingSeal:z.battle.tacticalOpening.seal,index:view.actionPosition.steps+1,
  elapsed:view.elapsed,separation:view.separation,conditionSeal:Actions.witnessCondition(z),
  currentBodyAndLaneObservation:'The two independently supported contact bodies have a genuine short near-field boundary and clear footings.',
  exitBoundaryObservation:'An actual nearby forest retreat route remains observable from the current shared local field.',
  restToRestClearLongitudinalLanes:true,
  supportForBoundedLocalContactWithoutCentreImpulse:true,
  noArmourWardWeaponOrActivePower:true,
  playerForwardExtent:Q.make('distance','750'),
  beastForwardExtent:Q.make('distance','750'),
  disengagementSeparation:Q.make('distance','5000'),
  playerAction:move,beastAction:move,
  ...(kind==='guard'?{
   partnerOpportunity:{beastId:companion.id,
    currentNearFieldObservation:'The real consenting Glasswing Skimmer remains visibly present beside the player at this precise original local encounter.',
    heardOrSeenLocalDanger:'The Glasswing Skimmer independently observes an approaching unfamiliar animal from its present short contact lane.',
    noAutomaticProtectionOrDamage:true,noCompelledAssistance:true,observedDuringCurrentInterval:true},
   ...(withPrism?{partnerPrismWitness:moment,difficultyContexts:{opponent:visibility}}:{})
  }:{})
 };
 return d;
}
let source=null,checkedOwners=0;
for(let seed=991100;seed<991180&&!source;seed++){
 const owner=E.newGame({seed,name:'Original Glasswing Partnership Witness',path:'undecided'});
 owner.player.attributes.cha=30;owner.player.attributes.wis=30;
 owner.player.skills.beastcraft.rank=5;owner.player.skills.contractLore={rank:5,xp:0};
 A.equal(E.dispatch(owner,'travel forest').ok,true);
 checkedOwners++;
 for(let i=0;i<9;i++){
  A.equal(E.dispatch(owner,'explore').ok,true);
  const animal=owner.beasts[owner.encounter.beastId];
  // Avoid the candidate's genuine first wildlife ID collision.
  if(i>0&&animal.species==='glasswing'&&!owner.encounter.threat){
   animal.sapience=1;animal.mood='attentive';animal.personalityTags=['affiliative'];
   animal.contractGradeAssessment={grade:1,species:animal.species,
    evolutionStage:animal.evolutionStage,individualGrade:animal.individualGrade,
    worldMinute:owner.world.minutes,
    source:'Controlled preexisting individual numeric Grade I observation, not a newly awarded candidate Grade'};
   R.bonds.register(owner,{beastId:animal.id,start:'unfamiliar'});
   const record=R.bonds.fromSave(owner,animal.id);
   record.trust=75;record.respect=65;record.willingness=80;
   const offer=R.act(owner,{system:'bond',operation:'consentOffer',params:{beastId:animal.id,depth:'light'}});
   if(offer.accepted){
    const seal=R.act(owner,{system:'bond',operation:'seal',params:{beastId:animal.id,depth:'light'}});
    if(seal.sealed){source={animal:structuredClone(animal),bond:structuredClone(record),
      name:owner.player.name,minute:owner.world.minutes,seed};break;}
   }
  }
  if(owner.encounter)A.equal(E.dispatch(owner,'leave').ok,true);
 }
}
A.ok(source,'An independently generated glasswing must really accept and seal the original light contract');
let verified=null,examined=0,previews=0;
for(let seed=993100;seed<994100&&!verified;seed++){
 const z=N.createIsolatedCandidate({seed,slug:'p4_partner_prism_real_'+seed,
  name:source.name,age:18,mode:'guided',path:'undecided',startLocation:'forest'}).state;
 const delta=Math.max(0,source.minute-z.world.minutes+1);
 if(delta){const start=z.world.minutes;E.advance(z,delta);W.finalizeTime(z,start);U.sync(z,{source:'legacy'});}
 const start=z.world.minutes;A.equal(E.exploreIsolatedCandidate(z).ok,true);
 W.finalizeTime(z,start);U.sync(z,{source:'legacy'});examined++;
 if(z.encounter.distanceMetres!==2)continue;
 const wild=z.beasts[z.encounter.beastId];
 if(E.SPECIES[wild.species].intelligence==='sapient'||source.animal.id===wild.id)continue;
 wild.sapience=1;
 wild.combatAssessment={beastId:wild.id,species:wild.species,evolutionStage:wild.evolutionStage,
  sapience:1,worldMinute:z.world.minutes,
  source:'An original observed short-range wild individual anatomy and independent combat response at the established forest site.',
  stats:{toughness:5,defense:12,stamina:8,vigor:1,will:1,offM:0,durM:0,
   sapience:1,attack:2,damage:4,boxes:[3,2,1]},
  behavior:{style:'cautious',nonlethal:true,canCommunicate:false,
   withdrawalDC:12,parleyDC:20,
   source:'The source-seen individual is cautious but can separately decide to attempt a natural short strike.'},used:false};
 z.beasts[source.animal.id]=structuredClone(source.animal);
 (z.table.bondRecords||={})[source.animal.id]=structuredClone(source.bond);
 z.player.partnerIds.push(source.animal.id);
 Provenance.begin(z,{beastId:wild.id});
 if(Agency.choose(z).plan!=='attack')continue;
 const d=witness(z,source.animal);
 let selected;
 try{selected=Partner.response(z,{type:'story',details:d},1,'guard');}
 catch(e){if(/unchosen partner Prism Flicker/.test(e.message))continue;throw e;}
 previews++;
 if(!selected?.nativeProtection)continue;
 // An original mist witness cannot impersonate optical prismatic light, and
 // revocation/exhaustion cannot be overridden by a player or GM event.
 const wrongKind=structuredClone(d);
 wrongKind.partnerMistWitness=wrongKind.partnerPrismWitness;
 delete wrongKind.partnerPrismWitness;
 A.throws(()=>Partner.response(z,{type:'story',details:wrongKind},1,'guard'),/cannot impersonate/);
 const withdrawn=structuredClone(z);
 withdrawn.beasts[source.animal.id].consent=false;
 A.throws(()=>Partner.response(withdrawn,{type:'story',details:d},1,'guard'),/authentic and locally witnessed/);
 const empty=structuredClone(z);
 empty.beasts[source.animal.id].energy=4;
 A.throws(()=>Partner.response(empty,{type:'story',details:d},1,'guard'),/unchosen partner Prism Flicker/);
 C.event(z,'story','The actual original Glasswing Skimmer has a visible native light opportunity as the separately observed wild animal approaches along the local opposing line.',d);
 const args={intent:'guard',witnessIndex:z.log.length-1},
  request={requestId:'p4-glasswing-prism-real-'+seed,expectedRevision:Request.revision(z),operation:'exchange',args},
  beforeEnergy=z.beasts[source.animal.id].energy,beforeMinute=z.world.minutes,
  beforeMana=z.player.mana,beforeRng=z.rngState;
 const result=Request.run(z,request);
 A.equal(result.observedPartnerResponse.response,'prism');
 A.equal(result.observedPartnerResponse.observedNativeProtection.abilityName,'Prism Flicker');
 A.equal(z.beasts[source.animal.id].energy,beforeEnergy-5);
 A.equal(z.player.mana,beforeMana);
 A.equal(z.world.minutes,beforeMinute);
 const action=z.battle.tacticalActions.rows[0].source.result;
 A.equal(action.partnerResponse.nativeProtection.energySpent,5);
 A.equal(action.beastAction.reachable,true);
 A.ok(action.beastAction.check,'The original opponent actually attempts its nearby contact');
 const playerBody=z.table.combatants.player;
 A.equal(action.beastAction.check.dc,D.derive(Math.min(100,playerBody.defense+2),visibility).dc);
 A.equal(action.partnerResponse.nativeProtection.noAdditionalCombatRoll,true);
 A.notEqual(z.rngState,beforeRng,'The actual opponent contact still receives its legitimate source roll');
 A.deepEqual(Request.run(z,request),result,'Identical retry must never repeat the five Energy spend');
 A.equal(z.beasts[source.animal.id].energy,beforeEnergy-5);
 const current=JSON.stringify(z);
 A.equal(Encounter.sceneStatus(z).tactical.elapsed.value,'4000000');
 A.equal(JSON.stringify(z),current);
 // The original animal may still act; do not force its retreat. Actual
 // independent later nonpursuit permits the locally witnessed close.
 let closure=null;
 for(let step=0;step<15&&z.battle;step++){
  const follow=witness(z,source.animal,'withdraw',false);
  C.event(z,'story','The actual player keeps withdrawing along the witnessed local escape line while the wild individual makes its next independent choice.',follow);
  const a={intent:'withdraw',witnessIndex:z.log.length-1};
  closure=Encounter.exchange(z,a);
 }
 if(z.battle)continue;
 A.ok(closure?.ended);
 A.equal(z.beasts[source.animal.id].energy,beforeEnergy-5);
 const archive=z.table.tacticalEncounterHistory.at(-1);
 A.equal(archive.source.partnerEnergyAfter.find(x=>x.beastId===source.animal.id).energy,beforeEnergy-5);
 const carry=Actions.clockCarry(z);
 A.deepEqual(carry,closure.remainingSubMinute);
 const edited=structuredClone(z),closed=edited.table.tacticalEncounterHistory.at(-1),
  rows=closed.source.battle.tacticalActions.rows,first=rows[0];
 first.source.result.partnerResponse.nativeProtection.energyAfter-=1;
 for(let i=0;i<rows.length;i++){
  if(i)rows[i].source.previous=rows[i-1].seal;
  rows[i].seal=hash(rows[i].source);
 }
 closed.seal=hash(closed.source);
 A.throws(()=>Actions.clockCarry(edited),/Unverified archived independent partner opportunity and response|Unverified original independent partner native Energy/);
 const badContext=structuredClone(z),past=badContext.table.tacticalEncounterHistory.at(-1),
  chain=past.source.battle.tacticalActions.rows;
 chain[0].source.witness.details.partnerPrismWitness.originalPrismFlickerObserved=false;
 chain[0].source.witnessHash=hash(chain[0].source.witness);
 for(let i=0;i<chain.length;i++){
  if(i)chain[i].source.previous=chain[i-1].seal;
  chain[i].seal=hash(chain[i].source);
 }
 past.seal=hash(past.source);
 A.throws(()=>Actions.clockCarry(badContext),/Unverified archived independent partner opportunity and response/);
 verified={companionSourceSeed:source.seed,wildSeed:seed,examined,previews,
  realPartner:source.animal.id,realWild:wild.id,owner:source.name,
  originalEnemyRoll:action.beastAction.check.roll,opponentDC:action.beastAction.check.dc,
  actualEnergySpent:5,closed:true,tamperRejected:true};
}
A.ok(verified,'An actual short wild encounter, independent native choice, opponent contact and safe archive must resolve');
console.log('P4 genuine partner Glasswing Skimmer defensive light, opponent visibility, conserved Energy and archived source PASS: '+JSON.stringify(verified));
