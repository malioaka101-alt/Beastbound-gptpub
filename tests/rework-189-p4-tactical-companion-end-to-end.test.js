'use strict';
// #189 P4: a genuinely engine-generated wild encounter and its real tactical
// request/closure. Controlled pre-existing bond/Grade observations are
// fixture prerequisites, NOT proof this test earned trust or Grade.\n// The original bond is sealed by the existing v1 owner; only its resulting\n// controlled history is staged inside a disposable nonplayable v2 assessment.
const A=require('node:assert/strict'),Crypto=require('node:crypto'),
 N=require('../scripts/new-campaign'),E=require('../engine'),
 R=require('../rules'),W=require('../rules/world'),U=require('../rules/unified'),
 C=require('../rules/core'),Q=require('../rules/typed-quantity'),
 Encounter=require('../rules/encounter'),Actions=require('../rules/tactical-actions'),
 Request=require('../rules/tactical-request'),Provenance=require('../rules/combat-provenance'),
 Agency=require('../rules/combat-agency'),Partner=require('../rules/tactical-partner-support');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const profile={force:Q.make('force','100'),loadedStroke:Q.make('distance','20'),
 reachBeyondSurface:Q.make('distance','500'),transferPermille:500,
 individualActionCalibration:'An observed limited ordinary human or animal near-field action can be supported at this surface.',
 contactSurfaceObservation:'The visible local clear ground supports a physically separate ordinary near-field body response.',
 noWeaponOrActivePower:true,supportedNoBodyDisplacement:true,
 targetTissue:{contactRegion:'Original observed surface contact on a living individual at the local interface.',
  localCalibration:'Conservative field calibration for the actual short action without invented whole-body damage.',
  lightWoundReference:Q.make('impact-work','20000')}};
let successful=null,worlds=0;
for(let seed=941011;seed<941091&&!successful;seed++){
 const z=N.createIsolatedCandidate({seed,slug:'p4_partner_engine_'+seed,mode:'guided',
  age:18,path:'undecided',startLocation:'forest'}).state;
 // Establish the volunteer using the ORIGINAL v1 public bond owner.
 // Candidate-v2 gameplay is deliberately sealed against R.act. The genuinely
 // resolved earlier owner/partner is transplanted as a CONTROLLED test source
 // into a separate disposable v2 combat state, never a live save migration.
 const owner=E.newGame({name:z.player.name,seed:seed+500001,path:'undecided'});
 owner.player.attributes.cha=30;owner.player.attributes.wis=30;
 owner.player.skills.beastcraft.rank=5;owner.player.skills.contractLore={rank:5,xp:0};
 A.equal(E.dispatch(owner,'travel forest').ok,true);
 let companion=null;
 for(let i=0;i<5;i++){
  A.equal(E.dispatch(owner,'explore').ok,true);
  const found=owner.beasts[owner.encounter.beastId];
  if(i===4&&!owner.encounter.threat&&E.SPECIES[found.species]?.intelligence!=='sapient'){
   companion=found;break;
  }
  A.equal(E.dispatch(owner,'leave').ok,true);
 }
 if(!companion)continue;
 // Numeric Grade and established rapport are controlled, pre-existing
 // fixture evidence; this test does not mint them as earned progression.
 companion.sapience=1;companion.personalityTags=['affiliative'];
 companion.mood='attentive';
 companion.contractGradeAssessment={grade:1,species:companion.species,
  evolutionStage:companion.evolutionStage,individualGrade:companion.individualGrade,
  worldMinute:owner.world.minutes,
  source:'Controlled prior original individual numeric Grade examination evidence for integration fixture'};
 R.bonds.register(owner,{beastId:companion.id,start:'unfamiliar'});
 const bond=R.bonds.fromSave(owner,companion.id);
 bond.trust=75;bond.respect=65;bond.willingness=80;
 const offer=R.act(owner,{system:'bond',operation:'consentOffer',params:{beastId:companion.id,depth:'light'}});
 if(!offer.accepted)continue;
 const sealed=R.act(owner,{system:'bond',operation:'seal',params:{beastId:companion.id,depth:'light'}});
 if(!sealed.sealed)continue;
 A.equal(owner.player.partnerIds.includes(companion.id),true);
 // Source-generated companion and its actually sealed/consented bond.
 // The v2 candidate never calls the legacy dispatch or imports a save.
 z.beasts[companion.id]=structuredClone(companion);
 (z.table.bondRecords||={})[companion.id]=structuredClone(bond);
 z.player.partnerIds.push(companion.id);
 const companionEnergy=companion.energy;
 const delta=Math.max(0,owner.world.minutes-z.world.minutes+1);
 if(delta){const start=z.world.minutes;E.advance(z,delta);
  W.finalizeTime(z,start);U.sync(z,{source:'legacy'});}
 let previous=z.world.minutes;
 A.equal(E.exploreIsolatedCandidate(z).ok,true);
 W.finalizeTime(z,previous);U.sync(z,{source:'legacy'});
 worlds++;
 const wild=z.beasts[z.encounter.beastId],distance=z.encounter.distanceMetres;
 if(E.SPECIES[wild.species]?.intelligence==='sapient'||distance<5)continue;
 wild.sapience=1;
 wild.combatAssessment={beastId:wild.id,species:wild.species,
  evolutionStage:wild.evolutionStage,sapience:1,worldMinute:z.world.minutes,
  source:'Current locally witnessed original wild individual body and cautious independent field behavior.',
  stats:{toughness:5,defense:12,stamina:8,vigor:1,will:1,offM:0,durM:0,sapience:1,
   attack:2,damage:4,boxes:[3,2,1]},
  behavior:{style:'cautious',nonlethal:true,canCommunicate:false,
   withdrawalDC:12,parleyDC:20,
   source:'Individually cautious wild being can hold position or retreat rather than pursuing.'},used:false};
 Provenance.begin(z,{beastId:wild.id});
 if(!['hold','retreat'].includes(Agency.choose(z).plan))continue;
 const current=Encounter.sceneStatus(z).tactical,o=z.battle.tacticalOpening.source;
 const boundary=Q.make('distance',String(Math.max(5000,Number(current.separation.value)+1000)));
 C.event(z,'story','The personally witnessed voluntary companion remains near the player as the independently encountered animal stands on a separate clear open woodland exit lane.',{
  origin:Actions.WITNESS,actorId:o.actorId,beastId:o.beastId,location:z.world.location,
  openingSeal:z.battle.tacticalOpening.seal,index:1,elapsed:current.elapsed,
  separation:current.separation,conditionSeal:Actions.witnessCondition(z),
  currentBodyAndLaneObservation:'Both actual physical individuals have sufficient independent clear local contact space.',
  exitBoundaryObservation:'The genuine open forest route reaches the measured nearby disengagement boundary.',
  restToRestClearLongitudinalLanes:true,supportForBoundedLocalContactWithoutCentreImpulse:true,
  noArmourWardWeaponOrActivePower:true,
  playerForwardExtent:Q.make('distance','500'),beastForwardExtent:Q.make('distance','750'),
  disengagementSeparation:boundary,playerAction:profile,beastAction:profile,
  partnerOpportunity:{beastId:companion.id,
   currentNearFieldObservation:'The existing contracted individual is visibly present on the exact short forest lane, not summoned by the player.',
   heardOrSeenLocalDanger:'The companion visibly notices the existing wild animal near the local observed disengagement route.',
   noCompelledAssistance:true,noAutomaticProtectionOrDamage:true,observedDuringCurrentInterval:true}});
 const args={intent:'withdraw',witnessIndex:z.log.length-1};
 const request={requestId:'p4-partner-wild-'+seed,expectedRevision:Request.revision(z),
  operation:'exchange',args};
 const prior=structuredClone(z);
 const outcome=Request.run(z,request);
 if(!outcome.ended)throw Error('Chosen original nonpursuit must permit this locally witnessed departure');
 A.equal(z.battle,null);
 A.ok(outcome.observedPartnerResponse);
 A.equal(outcome.observedPartnerResponse.beastId,companion.id);
 A.equal(outcome.observedPartnerResponse.noAutomaticCombatBonus,true);
 A.equal(z.beasts[companion.id].energy,companionEnergy);
 A.equal(z.player.mana,prior.player.mana);
 A.equal(z.world.minutes,prior.world.minutes,'Four-second contact remains in the original sub-minute carry');
 A.deepEqual(Request.run(z,request),outcome);
 const snapshot=JSON.stringify(z);A.deepEqual(Actions.clockCarry(z),outcome.remainingSubMinute);
 A.equal(JSON.stringify(z),snapshot);
 const clone=structuredClone(z),archive=clone.table.tacticalEncounterHistory.at(-1),
  row=archive.source.battle.tacticalActions.rows[0],
  result=row.source.result.partnerResponse;
 result.response=result.response==='alert'?'watch':'alert';
 result.observedSignal=result.response==='alert'?
  'An independently acting companion sounds a warning, without identifying the danger.':
  'The companion watches the local danger without committing to intervene.';
 row.seal=hash(row.source);archive.seal=hash(archive.source);
 A.throws(()=>Actions.clockCarry(clone),/Unverified archived independent partner opportunity and response/);
 const origin=structuredClone(z),closed=origin.table.tacticalEncounterHistory.at(-1);
 closed.source.battle.tacticalActions.initial.partnerSources.rows[0].beast.contractConsentEvidence.used=false;
 closed.source.battle.tacticalActions.initialSeal=hash(closed.source.battle.tacticalActions.initial);
 // Changing the historical source also invalidates all original receipts.
 closed.seal=hash(closed.source);
 A.throws(()=>Actions.clockCarry(origin),/Unverified archived independent partner opportunity and response|Unverified archived original action foundation|Unverified archived original action commitment chain/);
 successful={seed,worlds,realWildId:wild.id,realPartnerId:companion.id,
  response:outcome.observedPartnerResponse.response,originalClose:true,
  noExtraResource:true,archivedTamperRejected:true};
}
A.ok(successful,'Original source-generated candidate companion and wildlife need one real closed tactical opportunity');
console.log('P4 original wild companion tactical action and archived source replay PASS: '+JSON.stringify(successful));
