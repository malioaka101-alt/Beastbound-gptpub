'use strict';
const A=require('node:assert/strict'),FS=require('node:fs'),OS=require('node:os'),Path=require('node:path');
const Crypto=require('node:crypto'),E=require('../engine.js'),Atlas=require('../world/atlas'),
 Houses=require('../world/social-houses'),Realm=require('../world/simulation'),
 W=require('../rules/world'),R=require('../rules'),Turn=require('../scripts/chat-turn.js');
const digest=v=>Crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const social=(s,operation,params={})=>R.act(s,{system:'social',operation,params});
function seed(seed=87001){return E.newGame({seed,name:'Ordinary Resident Social World',path:'undecided'});}
{
 A.equal(Atlas.polities.length,24);
 A.equal(Houses.houses.length,28);
 A.equal(Object.keys(Houses.byId).length,28);
 A.equal(Object.keys(Houses.seed()).length,28);
 A.equal(new Set(Houses.houses.map(h=>h.id)).size,28);
 A.equal(new Set(Houses.houses.map(h=>h.polity)).size,24);
 A.ok(Houses.houses.some(h=>h.kind==='great house'));
 A.ok(Houses.houses.some(h=>h.kind==='court dynasty'));
 A.ok(Houses.houses.some(h=>h.kind==='clan federation'));
 A.ok(Houses.houses.some(h=>h.kind==='specialist family'));
 A.ok(Houses.houses.some(h=>h.kind==='nonhuman kin council'));
 for(const h of Houses.houses){
  A.ok(Atlas.P[h.polity],h.name);
  A.ok(h.duty.length>20&&h.dispute.length>20);
  A.ok(h.elder.length>4&&h.relative.length>4);
  A.ok(h.relation.length>4);
  A.ok(h.politicalStatus.length>8);
  A.equal(h.authorityRule.includes('formal office'),true);
 }
}
{
 const s=seed(),before=E.exportGame(s),rng=s.rngState;
 const v=social(s,'status');
 A.equal(v.polity,'Reedmarch Compact');
 A.equal(v.government,'council');
 A.equal(v.localPublicHouses.length,4);
 A.equal(v.knownCharters.length,0);
 A.equal(v.letters.length,0);
 A.equal(v.familyBackground,null);
 A.ok(v.localPublicHouses.every(h=>h.polity==='Reedmarch Compact'));
 A.equal(v.localPublicHouses.some(h=>h.id==='goldbough'),false);
 A.equal(E.exportGame(s),before);A.equal(s.rngState,rng);
 A.throws(()=>social(s,'inquire',{houseId:'goldbough'}),/locally filed publicly accessible/);
 A.throws(()=>social(s,'inquire',{houseId:'invented_dragon_dynasty'}),/locally filed publicly accessible/);
 A.throws(()=>social(s,'inquire',{houseId:'fenwake',succeed:true}),/Only an actual known household/);
 A.equal(E.exportGame(s),before);A.equal(s.rngState,rng);
}
{
 const s=seed(87003),coins=s.player.coins,minute=s.world.minutes;
 const v=social(s,'inquire',{houseId:'fenwake'});
 A.equal(v.consulted,true);A.equal(v.minutes,15);
 A.equal(v.house.name,'House Fenwake');
 A.equal(v.elder,'Ilyen Fenwake');
 A.equal(v.relation,'nephew');
 A.equal(v.knowledgeOnly,true);
 A.equal(v.noAutomaticKinship,true);
 A.equal(v.noAutomaticBloodline,true);
 A.equal(s.player.coins,coins);
 A.equal(s.world.minutes,minute+15);
 A.equal(s.table?.socialFabric?.inquiries?.length,1);
 const item=s.table.socialFabric.inquiries[0];
 A.equal(item.houseId,'fenwake');
 A.equal(digest(s.log[item.eventIndex]),item.eventHash);
 const shown=social(s,'status');
 A.equal(shown.knownCharters[0].name,'House Fenwake');
 A.equal(shown.knownCharters[0].kinshipToPlayer,'unverified');
 const saved=E.exportGame(s),rng=s.rngState;
 A.throws(()=>social(s,'inquire',{houseId:'fenwake'}),/already been examined today/);
 A.throws(()=>social(s,'request',{houseId:'fenwake',purpose:'grant me the crown'}),
  /supported public inquiry purpose/);
 A.throws(()=>social(s,'request',{houseId:'fenwake',purpose:'request_audience',automaticRank:10}),
  /Only an actual known household/);
 A.equal(E.exportGame(s),saved);A.equal(s.rngState,rng);
 const letter=social(s,'request',{houseId:'fenwake',purpose:'offer_service'});
 A.equal(letter.registered,true);
 A.equal(letter.guaranteedMembership,false);
 A.equal(letter.guaranteedResponse,false);
 A.equal(s.player.coins,coins);
 A.equal(s.table.socialFabric.letters[0].state,'sent');
 const waiting=social(s,'status');
 A.equal(waiting.letters[0].response,null);
 A.equal(waiting.letters[0].state,'sent');
 const beforeSix=s.world.minutes;
 W.advance(s,6);
 A.equal(s.world.minutes,beforeSix+6*1440);
 const answer=s.table.socialFabric.letters[0];
 A.equal(answer.state,'held_at_registry');
 A.equal(answer.responseDay>=Math.floor(answer.postedAtMinute/1440)+6,true);
 A.equal(answer.responseOrigin,'Independent world-sixday household correspondence');
 A.ok(answer.response.includes('household')||answer.response.includes('work offer'));
 A.equal(social(s,'status').letters[0].response,null);
 const received=social(s,'collect',{letterId:letter.letterId});
 A.equal(received.collected,true);
 A.equal(received.houseId,'fenwake');
 A.equal(received.minutes,8);
 A.equal(received.noAutomaticMembership,true);
 A.equal(received.noRankGranted,true);
 A.equal(social(s,'status').letters[0].response,answer.response);
 const after=E.exportGame(s);
 A.throws(()=>social(s,'collect',{letterId:letter.letterId}),/uncollected real household response/);
 A.equal(E.exportGame(s),after);
}
{
 const s=seed(87005);
 s.world.minutes=23*60;
 const old=E.exportGame(s);
 A.throws(()=>social(s,'inquire',{houseId:'fenwake'}),/daytime appointment hours/);
 A.equal(E.exportGame(s),old);
 s.world.minutes=8*60;
 s.encounter={beastId:'unresolved_wildlife'};
 const danger=E.exportGame(s);
 A.throws(()=>social(s,'inquire',{houseId:'fenwake'}),/active wildlife threat/);
 A.equal(E.exportGame(s),danger);
}
{
 const s=seed(87007);
 const w=Realm.ensure(s),oldWorldRng=w.rngState,
  original=JSON.stringify(w.houses),
  oldE=E.exportGame(s);
 // There are genuine independently maintained actors, without a new quest
 // or privileged family ties and without contaminating the player's RNG.
 W.advance(s,6*4);
 A.equal(w.ticks.months,0,'24 days are not yet a full calendar month');
 A.equal(JSON.stringify(w.houses),original);
 W.advance(s,6);
 A.equal(w.ticks.months,1);
 A.ok(Object.values(w.houses).every(x=>x.lastUpdated>0));
 A.notEqual(JSON.stringify(w.houses),original);
 A.notEqual(w.rngState,oldWorldRng);
 A.notEqual(E.exportGame(s),oldE);
 for(let i=0;i<3;i++)W.advance(s,30);
 A.ok(Object.values(w.houses).some(x=>x.cycles>=1));
 const events=w.chronicle.filter(x=>x.subject?.startsWith('house:'));
 A.ok(events.length>=Houses.houses.length);
 A.ok(events.every(x=>Atlas.P[x.region]));
 A.ok(events.every(x=>x.releaseDay>=x.day));
 A.equal(s.player.path,'undecided');
 A.equal(s.table?.socialFabric?.inquiries?.length||0,0);
}
{
 const dir=FS.mkdtempSync(Path.join(OS.tmpdir(),'bb-social-family-'));
 try{
  const file=Path.join(dir,'character.json'),s=seed(87011);
  FS.writeFileSync(file,E.exportGame(s)+'\n');
  const first=FS.readFileSync(file,'utf8');
  const look=Turn.execute(file,{id:'social_readonly_0001',mode:'rule',system:'social',operation:'status',params:{}});
  A.equal(look.applied,false);
  A.equal(look.output.rules.localPublicHouses.length,4);
  A.equal(FS.readFileSync(file,'utf8'),first);
  const bad={id:'social_fake_0001',mode:'rule',system:'social',operation:'request',
   params:{houseId:'fenwake',purpose:'offer_service',grant:'permanent great clan heir'}};
  A.throws(()=>Turn.execute(file,bad),/Only an actual known household/);
  A.equal(FS.readFileSync(file,'utf8'),first);
  const inquiry={id:'social_charter_0001',mode:'rule',system:'social',operation:'inquire',params:{houseId:'marshglass'}};
  const registered=Turn.execute(file,inquiry);
  A.equal(registered.applied,true);
  A.equal(registered.output.rules.elder,'Veyna Marshglass');
  A.equal(Turn.execute(file,inquiry).duplicate,true);
  const mail={id:'social_letter_0001',mode:'rule',system:'social',operation:'request',
   params:{houseId:'marshglass',purpose:'request_history'}};
  const sent=Turn.execute(file,mail);
  A.equal(sent.applied,true);
  A.equal(sent.output.rules.guaranteedMembership,false);
  A.equal(Turn.execute(file,mail).duplicate,true);
  const actual=E.importGame(FS.readFileSync(file,'utf8'));
  A.equal(actual.table.socialFabric.inquiries.length,1);
  A.equal(actual.table.socialFabric.letters.length,1);
  A.equal(actual.table.socialFabric.letters[0].response,undefined);
  A.equal(actual.player.coins,s.player.coins);
 }finally{FS.rmSync(dir,{recursive:true,force:true});}
}
// Actual independent household response, existing registry time and custody.
{
 const s=seed(87031),w=Realm.ensure(s);
 social(s,'inquire',{houseId:'marshglass'});
 const request=social(s,'request',{houseId:'marshglass',purpose:'request_archive_consultation'});
 const m=s.table.socialFabric.letters.at(-1);
 A.equal(m.state,'sent');
 A.equal(social(s,'status').letters.at(-1).response,null);
 W.advance(s,6);
 A.equal(m.state,'held_at_registry');
 A.ok(Houses.archiveReplyValid(m));
 A.equal(social(s,'status').letters.at(-1).response,null);
 const old=m.archiveReply.source.decision.accepted;
 m.archiveReply.source.decision.accepted=!old;
 m.archiveReply.sourceHash=digest(m.archiveReply.source);
 A.throws(()=>social(s,'collect',{letterId:request.letterId}),/not authenticated/);
 m.archiveReply.source.decision.accepted=old;
 m.archiveReply.sourceHash=digest(m.archiveReply.source);
 const result=social(s,'collect',{letterId:request.letterId});
 A.equal(result.archiveInvitation.noPrivateContentsOrSkillGranted,true);
 A.equal(result.archiveInvitation.status,old?'invited-to-arrange-reading':'declined');
 A.equal(result.noAutomaticMembership,true);
 A.ok(Houses.archiveReplyValid(E.importGame(E.exportGame(s)).table.socialFabric.letters.at(-1)));
 A.throws(()=>social(s,'npcArchiveRequest',{actorId:'emergent:person_999999',witnessIndex:0}),/independent applicant/);
 A.equal(social(s,'status').letters.length,1);
}
// NPCs use the very same local household correspondence, with their own
// actual personal decisions and no player-private letter or learned power.
{
 const People=require('../world/emergent-people'),Core=require('../rules/core'),Social=require('../rules/social-fabric');
 let applications=0,collections=0;
 for(let seedId=87040;seedId<87048&&!collections;seedId++){
  const s=seed(seedId),w=Realm.ensure(s),people=People.ensure(w),
   region=Atlas.R.morrowfen_basin,eco=w.ecosystems[region.id],host=w.countries[region.polity];
  eco.quality=75;eco.pressure=18;eco.water=75;eco.forage=80;
  host.prosperity=75;host.stability=78;
  const demand=People.sourceDemand(w,region);A.ok(demand);
  const p=People._debug.make(w,people,0,demand);
  p.shift=People.shift(p,0,w);
  s.world.minutes=600;s.world.location='crossing';
  A.ok(People.presence(w,p.actorId,'crossing',0,600));
  Core.event(s,'story',p.name+' considers making a local archive inquiry.',{
   origin:Social.NPC_ARCHIVE,actorId:p.actorId,houseId:'marshglass',location:'crossing'});
  const playerRng=s.rngState,before=s.world.minutes;
  const out=social(s,'npcArchiveRequest',{actorId:p.actorId,witnessIndex:s.log.length-1});
  const letter=s.table.socialFabric.letters.at(-1);
  A.equal(s.rngState,playerRng);A.equal(s.world.minutes-before,out.independentlyApplied?12:5);
  A.ok(Social.verifyArchiveRequest(s,letter));
  A.deepEqual(social(s,'status').letters,[]);
  A.equal(Social.npcArchiveStatus(s,p)[0].noPrivateContentsOrSkillGranted,true);
  A.throws(()=>social(s,'collect',{letterId:out.letterId}),/uncollected real household response/);
  if(!out.independentlyApplied)continue;
  applications++;
  W.advance(s,6);
  A.equal(letter.state,'held_at_registry');
  A.ok(Houses.archiveReplyValid(letter));
  if(!People.presence(w,p.actorId,'crossing',Math.floor(s.world.minutes/1440),s.world.minutes%1440))continue;
  Core.event(s,'story',p.name+' has the opportunity to collect the original reply.',{
   origin:Social.PICKUP,actorId:p.actorId,letterId:letter.letterId,location:'crossing'});
  const pickup=social(s,'npcArchiveCollect',{actorId:p.actorId,letterId:letter.letterId,witnessIndex:s.log.length-1});
  if(pickup.independentlyCollected)collections++;
  A.equal(Social.npcArchiveStatus(s,p)[0].noPrivateContentsOrSkillGranted,true);
  A.deepEqual(social(s,'status').letters,[]);
  const backup=E.importGame(E.exportGame(s)),bp=Realm.peek(backup).emergentPeople.people[p.id];
  A.deepEqual(Social.npcArchiveStatus(backup,bp),Social.npcArchiveStatus(s,p));
 }
 A.ok(applications>0,'Actual independent applications sampled');
 A.ok(collections>0,'Actual independently collected correspondence sampled');
 console.log('Original NPC archive correspondence: '+applications+' independent applications, '+collections+' collections, no inherited or learned power');
}
// A granted invitation does not itself teach anything. Only the actual
// provided, supervised non-patient teaching extract is a research task.
{
 const Core=require('../rules/core'),Social=require('../rules/social-fabric'),
  Civic=require('../rules/independent-original-civic-practice'),Lore=require('../world/renown-and-practice');
 const Lineage=require('../rules/beast-origin-lineage'),Origin=require('../rules/independent-original-origin-research'),
  Potential=require('../rules/potential-mechanics'),Lives=require('../world/independent-person-lives');
 let studied=false;
 function mapSource(s,actorId,sourceId){
  const description='A separately witnessed and measured tissue response, its actual physical constraints and limitations are recorded without any tissue acquisition.';
  Core.event(s,'story',description,{origin:Lineage.SOURCE,actorId,sourceId,location:'crossing'});
  const observation=structuredClone(s.log.at(-1)),q={origin:Lineage.SOURCE,sourceId,
   traitName:'Measured annotation research tissue candidate',route:'origin-cultivation',
   exactObservedMechanism:description,originalBiology:description,magicalRequirements:description,
   spiritualRequirements:description,metabolicLimits:description,conflictLimit:description,
   integrationLoad:1,energyMode:'metabolic',rights:{mode:'unresolved',verified:false,originalProvenance:description},
   observation,observationHash:digest(observation),minute:s.world.minutes,location:'crossing'};
  s.table.originTraitSources||={};s.table.originTraitSources[sourceId]={origin:Lineage.SOURCE,source:q,seal:digest(q)};
 }
 function mappingWitness(s,actorId,sourceId,archiveStudyHash){
  Core.event(s,'story','The individual applies their own understanding of annotations to a fresh original tissue mapping experiment.',{
   origin:Lineage.MAP,actorId,sourceId,location:'crossing',archiveStudyHash,
   annotationApplication:'Compare the observed response to the original explanatory annotation framework, separating evidence from inference.',
   measuredIndividualResponse:'The actual local response is recorded without claiming a mechanism beyond the observation.',
   independentFailureLimit:'The observation proves neither acquisition rights nor a compatible functional trait.'});
  return s.log.length-1;
 }
 function witness(s,letter,actorId='player'){
  Core.event(s,'story','A supervised reading of the actual house-provided non-patient teaching extract is arranged at the registrar desk.',{
   origin:Civic.ORIGIN,actorId,jobId:Lore.ARCHIVE_STUDY.id,location:'crossing',
   archiveLetterId:letter.letterId,archiveMethodId:'marshglass_private',archiveHouseId:'marshglass',
   supervisingRegistrarId:'elira',houseProvidedSupervisedTeachingExtract:true,noPatientRecordsOrCopying:true,
   actualMethod:'Compare the supplied annotations against the explanatory teaching examples.',
   existingPhysicalWorksite:'The actual Morrowfen registrar desk and supplied teaching extract.',
   observedDifficulty:'Distinguish the evidence from the untested assumptions without making a diagnosis.',
   noImaginaryPatientOrEmployment:true});
 }
 for(let n=87060;n<87140&&!studied;n++){
  const s=seed(n);social(s,'inquire',{houseId:'marshglass'});
  const sent=social(s,'request',{houseId:'marshglass',purpose:'request_archive_consultation'});
  const letter=s.table.socialFabric.letters.at(-1);
  W.advance(s,6);const got=social(s,'collect',{letterId:sent.letterId});
  witness(s,letter);
  const args={witnessIndex:s.log.length-1},before=E.exportGame(s);
  if(got.archiveInvitation.status!=='invited-to-arrange-reading'){
   A.throws(()=>social(s,'archiveStudy',args),/authentic supervised archive/);
   A.equal(E.exportGame(s),before);continue;
  }
  A.ok(Social.archiveStudyAccess(s,null,s.log.at(-1),s.world.minutes));
  A.throws(()=>R.act(s,{system:'world',operation:'culturalPractice',params:{
   id:Lore.ARCHIVE_STUDY.id,minutes:60,approach:'Read these without any permission'}}),/actually established local profession/);
  const old=s.player.stamina,oldTime=s.world.minutes,origin=structuredClone(s.player.origin);
  const result=social(s,'archiveStudy',args);
  A.equal(result.studied,true);A.equal(result.researchPractice,result.check.success?2:1);
  A.equal(s.player.stamina,old-2);A.equal(s.world.minutes,oldTime+60);
  A.deepEqual(s.player.origin,origin);
  A.equal(letter.archiveStudy.sourceHash,digest(letter.archiveStudy.source));
  witness(s,letter);
  A.throws(()=>social(s,'archiveStudy',{witnessIndex:s.log.length-1}),/unused authentic supervised archive/);
  const seal=letter.archiveStudy.sourceHash,theory=Social.playerArchiveTheory(s,seal,s.world.minutes);
  A.equal(!!theory,result.check.success);
  if(!theory)continue;
  R.unified.ensurePlayer(s);
  const id='annotation_player_source';
  mapSource(s,'player',id);
  const beforeBad=E.exportGame(s);
  const invalid=mappingWitness(s,'player',id,'0'.repeat(64)),badSnapshot=E.exportGame(s);
  A.throws(()=>R.act(s,{system:'origin',operation:'lineageMap',params:{
   sourceId:id,witnessIndex:invalid,minutes:60}}),/No successful prior personal/);
  A.equal(E.exportGame(s),badSnapshot);
  const base=Lineage.mappingSpec(1,60,s.player.attributes.int,s.player.skills.research.rank,Potential.read(s,'bloodlineExpression').modifier);
  const mapped=R.act(s,{system:'origin',operation:'lineageMap',params:{
   sourceId:id,witnessIndex:mappingWitness(s,'player',id,seal),minutes:60}});
  A.equal(mapped.personalAnnotationContextBonus,1);
  A.equal(mapped.check.modifier,base.modifier+1);
  A.equal(mapped.seeded,false);A.equal(mapped.rightsEstablished,false);
  A.ok(Lineage.verify(E.importGame(E.exportGame(s))));
  studied=true;
 }
 A.ok(studied,'A successful original paid research study supports an actual optional player map');
 // Source-seeded independent applicants actually decide submission, pickup and study.
 const People=require('../world/emergent-people'),Combat=require('../rules/combat');
 let npcStudied=false,attempted=0;
 for(let n=87080;n<87280&&!npcStudied;n++){
  const s=seed(n),w=Realm.ensure(s),roster=People.ensure(w),
   region=Atlas.R.morrowfen_basin,eco=w.ecosystems[region.id],host=w.countries[region.polity];
  Object.assign(eco,{quality:75,pressure:18,water:75,forage:80});
  Object.assign(host,{prosperity:75,stability:78});
  const p=People._debug.make(w,roster,0,People.sourceDemand(w,region));
  p.shift=People.shift(p,0,w);s.world.minutes=600;s.world.location='crossing';
  Core.event(s,'story',p.name+' considers submitting an actual supervised archive inquiry.',{
   origin:Social.NPC_ARCHIVE,actorId:p.actorId,houseId:'marshglass',location:'crossing'});
  if(!social(s,'npcArchiveRequest',{actorId:p.actorId,witnessIndex:s.log.length-1}).independentlyApplied)continue;
  const letter=s.table.socialFabric.letters.at(-1);
  W.advance(s,6);
  if(!letter.archiveReply?.source.decision.accepted||
   !People.presence(w,p.actorId,'crossing',6,s.world.minutes%1440))continue;
  Core.event(s,'story',p.name+' has the opportunity to collect the actual archive response.',{
   origin:Social.PICKUP,actorId:p.actorId,letterId:letter.letterId,location:'crossing'});
  if(!social(s,'npcArchiveCollect',{actorId:p.actorId,letterId:letter.letterId,witnessIndex:s.log.length-1}).independentlyCollected)continue;
  const scene=p.name+' is an uninjured, unarmed, unarmoured adult here at crossing, directly witnessed and conscious.';
  s.chatRuntime||={};s.chatRuntime.scene=scene;
  const linked=R.act(s,{system:'health',operation:'linkWitnessedHuman',params:{npcId:p.actorId,witness:scene}}),
   body=Combat.get(s,linked.id);
  // A native body can have insufficient stamina for the full reading.
  // Sample the next independently generated candidate instead of granting rest.
  if(body.stamina<2||body.status!=='ok'||body.wounds.some(x=>x!==0)||s.world.minutes%1440+60>1080)continue;
  witness(s,letter,p.actorId);
  const args={actorId:p.actorId,witnessIndex:s.log.length-1,minutes:60},
   originalStamina=body.stamina,oldMinute=s.world.minutes,playerRng=s.rngState,
   originalPlayerResearch=structuredClone(s.player.skills.research),before=E.exportGame(s);
  A.throws(()=>social(s,'archiveStudy',{witnessIndex:s.log.length-1}),/authentic supervised archive/);
  A.equal(E.exportGame(s),before);
  const result=R.act(s,{system:'world',operation:'npcCivicPractice',params:args});
  attempted++;
  A.equal(s.rngState,playerRng);A.deepEqual(s.player.skills.research,originalPlayerResearch);
  A.equal(result.restrictedStudy,true);A.equal(result.noTraitOrTechniqueGranted,true);
  A.equal(s.world.minutes-oldMinute,result.independentlyAccepted?60:5);
  A.equal(body.stamina,originalStamina-(result.independentlyAccepted?2:0));
  A.deepEqual(social(s,'status').letters,[]);
  const practice=p.originalCivicPractice.at(-1);
  A.equal(practice.source.archiveAccess.letterId,letter.letterId);
  A.equal(practice.source.ppAwarded,result.independentlyAccepted?(practice.source.check.success?2:1):0);
  A.equal(Civic.mayPublish(practice.source),false);
  A.deepEqual(p.knownTechniques,[]);A.equal(p.ancestry,null);A.equal(p.inheritance,null);
  const copy=E.importGame(E.exportGame(s)),cp=Realm.peek(copy).emergentPeople.people[p.id];
  A.deepEqual(Civic.privateStatus(copy,cp),Civic.privateStatus(s,p));
  cp.originalCivicPractice.at(-1).source.archiveAccess.replyHash='0'.repeat(64);
  cp.originalCivicPractice.at(-1).seal=digest(cp.originalCivicPractice.at(-1).source);
  A.throws(()=>Civic.privateStatus(copy,cp),/history altered/);
  if(result.independentlyAccepted){
   witness(s,letter,p.actorId);
   A.throws(()=>R.act(s,{system:'world',operation:'npcCivicPractice',params:{
    actorId:p.actorId,witnessIndex:s.log.length-1,minutes:60}}));
   const theory=Civic.archiveTheory(s,p,practice.seal,s.world.minutes);
   A.equal(!!theory,practice.source.check.success);
   if(!theory)continue;
   A.equal(Social.playerArchiveTheory(s,practice.seal,s.world.minutes),null);
   W.advance(s,1);
   const minute=s.world.minutes,day=Math.floor(minute/1440);
   if(!People.presence(w,p.actorId,'crossing',day,minute%1440)||
    body.stamina<1||body.wounds.some(x=>x!==0)||minute%1440+60>1080)continue;
   s.chatRuntime.scene=scene;
   Lives.enroll(s,{actorId:p.actorId,interests:['academic','craft'],
    motivation:'A personally motivated effort to apply the understood annotations to an actual separate pattern map.',witness:scene});
   const sourceId='annotation_npc_source';
   mapSource(s,p.actorId,sourceId);
   const mapping=mappingWitness(s,p.actorId,sourceId,practice.seal),
    mapRng=s.rngState,sourceRank=Civic.rankAt(s,p,'research',minute),
    expected=Lineage.mappingSpec(1,60,p.mechanicalFoundation.baselineAttributes.int,sourceRank,
     Potential.bonus(p.mechanicalFoundation.unassessedPotential.bloodlineExpression));
   const mapped=R.act(s,{system:'origin',operation:'npcLineageMap',params:{
    actorId:p.actorId,sourceId,witnessIndex:mapping,minutes:60}});
   const q=p.originalOriginPatternResearch.sessions.at(-1).source;
   A.equal(q.annotationStudy.studyHash,practice.seal);
   A.equal(q.annotationStudy.bonus,1);A.equal(s.rngState,mapRng);
   A.equal(mapped.personalAnnotationContextApplied,mapped.independentlyAccepted);
   A.ok(Origin.verify(s,p));
   if(!mapped.independentlyAccepted)continue;
   A.equal(q.check.modifier,expected.modifier+1);
   const re=E.importGame(E.exportGame(s)),rp=Realm.peek(re).emergentPeople.people[p.id];
   A.ok(Origin.verify(re,rp));
   const row=rp.originalOriginPatternResearch.sessions.at(-1);
   row.source.annotationStudy.bonus=2;row.seal=digest(row.source);
   A.equal(Origin.verify(re,rp),false);
   npcStudied=true;
  }
 }
 A.ok(npcStudied,'A successful independently earned study supports a real voluntarily chosen personal map');
 console.log('Independent archive study: '+attempted+' actual decisions, at least one personally chosen paid study, no player RNG or private publication');
 console.log('Original restricted annotation study: one actual research check, practice and paid time/stamina, no trait, publication or copying');
}
console.log('28 source-scoped family households across 24 states; local charter research, independent slow family mail, and no invented lineage rank');
