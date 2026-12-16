'use strict';
// Genuine ecology -> consent-independent biological opportunity -> source
// verified gestation -> persistent natural children, using disposable saves.
const A=require('node:assert/strict'),FS=require('node:fs'),OS=require('node:os'),
 Path=require('node:path'),E=require('../engine.js'),R=require('../rules'),
 W=require('../rules/world'),Births=require('../world/wild-generations'),
 Turn=require('../scripts/chat-turn.js');
const rule=(s,operation,params={})=>R.act(s,{system:'world',operation,params});
function pair(seed,species='fenfox',captureCandidate=false){
 const s=E.newGame({name:'Wild Generation Regression',seed,path:'undecided'});
 A.equal(E.dispatch(s,'travel forest').ok,true);
 const parents=[],candidateParents={};
 for(let n=0;n<180&&parents.length<2;n++){
  A.equal(E.dispatch(s,'explore').ok,true);
  const id=s.encounter.beastId,b=s.beasts[id];
  if(b.species===species&&!s.encounter.threat&&
    E.SPECIES[b.species].intelligence!=='sapient'&&
    !/terrified|panicked|fleeing|hostile/i.test(b.mood)){
   if(captureCandidate){
    // Branch before the FIRST original life witness, not a conversion of
    // an already established legacy individual. Only the isolated source
    // fixture below combines these alternate original-life snapshots.
    require('../world/simulation').ensure(s);
    const copy=structuredClone(s);copy.mechanicsVersion=2;copy.table.realm.mechanicsVersion=2;
    A.equal(require('../world/wild-lives').watch(copy,{}).watched,true);
    candidateParents[id]=structuredClone(copy.beasts[id]);
   }
   A.equal(rule(s,'watchWildBeast').watched,true);
   parents.push(id);
  }
  if(s.encounter)A.equal(E.dispatch(s,'leave').ok,true);
 }
 A.equal(parents.length,2,'two naturally encountered witnessed individuals of authored species');
 return {s,parents,candidateParents};
}
{
 const s=E.newGame({seed:819001,name:'No Free Parents'}),original=E.exportGame(s);
 A.deepEqual(Births.sixday(s,6),{conceptions:0,births:0});
 A.equal(E.exportGame(s),original);
 A.throws(()=>Births.sixday(s,-1),/Authentic completed world sixday/);
 A.equal(Births._debug.role(s,{id:'forgery',species:'fenfox'}),null);
 A.equal(E.exportGame(s),original);
 A.equal(Births.Species.fenfox.family,'Vulpiridae');
 A.equal(Births.Species.stonehare.family,'Leporidae');
 A.notEqual(Births.Species.fenfox.gestationDays,
  Births.Species.stonehare.gestationDays);
}
{
 // Different species, unwitnessed animals and claimed proximity cannot
 // spontaneously fabricate parentage, mutations or newborns.
 const {s,parents}=pair(819002,'fenfox');
 const originals=Object.keys(s.beasts).length,external=s.rngState;
 const unbornParent=s.beasts[parents[0]];
 W.advance(s,6);
 A.equal(Births._debug.lifeProof(s,unbornParent),true,
  'source-witnessed adult baseline remains plausible without inventing birthdate');
 A.ok(['gestational','non-gestational'].includes(
  Births._debug.role(s,unbornParent)));
 A.ok(Object.keys(s.beasts).length>=originals);
 A.equal(unbornParent.sex,'unrecorded',
  'internally established reproductive roles are not a claim of observed sex');
 A.equal(unbornParent.age,'young adult',
  'older animals still have no invented exact biological age');
 A.equal(s.player.partnerIds.length,0);
 A.equal(s.table?.bondRecords?.[parents[0]],undefined);
 A.equal(s.player.soul.phase,0);
 A.equal(s.player.arcane.circles,0);
}
{
 // Natural reproduction is genuinely conditional and not guaranteed.
 // We require at least one independent conception AND resulting live young
 // across a broad deterministic set of real, unforced witnessed pairings.
 let successful=null,failedChance=false;
 for(let seed=819100;seed<819180;seed++){
  const {s,parents}=pair(seed);
  const rs=parents.map(id=>Births._debug.role(s,s.beasts[id]));
  if(rs[0]===rs[1]){failedChance=true;continue;}
  const start=E.exportGame(s),clone=E.importGame(start),initialCount=Object.keys(s.beasts).length;
  W.advance(s,180);W.advance(clone,180);
  A.deepEqual(s.table.realm.wildGestations,clone.table.realm.wildGestations,
   'the same real timeline reproduces the same private gestations and births');
  A.deepEqual(Object.keys(s.beasts).sort(),Object.keys(clone.beasts).sort());
  A.equal(s.player.partnerIds.length,0);
  A.equal(s.table?.bondRecords?.[parents[0]],undefined);
  A.equal(s.player.soul.phase,0);
  A.equal(s.player.arcane.circles,0);
  const babies=Object.values(s.beasts).filter(b=>
   b.wildBirth?.origin===Births.ORIGIN);
  if(!babies.length){failedChance=true;continue;}
  A.ok(Object.keys(s.beasts).length>initialCount);
  for(const young of babies){
   const source=young.wildBirth.source;
   A.equal(source.origin,Births.ORIGIN);
   A.equal(young.wildBirth.birthHash,Births._debug.hash(source));
   A.equal(source.beastId,young.id);
   A.equal(source.species,young.species);
   A.equal(source.parentIds.length,2);
   A.ok(source.parentIds.every(id=>!!s.beasts[id]));
   A.equal(source.sourceHashes.length,2);
   A.equal(source.parentIds.map(id=>s.beasts[id].individualLife.sourceHash)
    .join('|'),source.sourceHashes.join('|'));
   A.ok(source.bornDay>=source.conceivedDay+Births.Species[young.species].gestationDays);
   A.equal(young.age=== 'young adult'||young.age==='adolescent'||
    young.age==='juvenile'||young.age==='newborn',true);
   A.equal(young.sex,'unrecorded','no false observational reproductive sex assigned');
   A.equal(young.owner,null);A.equal(young.consent,false);
   A.equal(young.relationship,'wild');
   A.equal(young.level,1);A.equal(young.evolutionStage,'Base');
   A.equal(young.speciesGrade,E.SPECIES[young.species].grade);
   A.equal(young.individualGrade,E.SPECIES[young.species].grade);
   A.deepEqual(young.individualLife.witnessed,[]);
   // Actual physical and power-system heredity is not a copied spell rank.
   A.equal(young.originPattern.origin,'source-bound-Origin-inheritance-v1');
   A.equal(young.originPattern.birthSourceHash,young.wildBirth.birthHash);
   A.deepEqual(young.originPattern.parentIds,source.parentIds);
   A.ok(Number.isInteger(young.originPattern.physical.resilience));
   A.ok(Number.isInteger(young.originPattern.systemAptitude.arcane));
   A.ok(Number.isInteger(young.originPattern.systemAptitude.soul));
   A.ok(['expressed','dormant'].includes(young.originPattern.bloodline.expression));
   A.equal(young.maxHp,Math.max(1,Math.floor(E.SPECIES[young.species].hp*
    (young.age==='newborn'?1/3:young.age==='juvenile'?.55:
     young.age==='adolescent'?.8:1))+
    Math.round((young.originPattern.physical.resilience-50)/10)));
   A.equal(young.maxEnergy,Math.max(1,Math.floor(E.SPECIES[young.species].energy*
    (young.age==='newborn'?1/3:young.age==='juvenile'?.55:
     young.age==='adolescent'?.8:1))+
    Math.round((young.originPattern.physical.energyConduction-50)/10)));
   A.deepEqual(young.techniques,[],'family-learned techniques require actual training');
   A.equal(young.individualLife.sourceHash,
    Births._debug.hash(young.individualLife.source));
   A.equal(young.wildAgeDays,s.table.realm.wildReproductionLastDay-
    young.wildBirth.source.bornDay,
    'biological age is recorded at real ticks, not from first sighting');
   A.equal(young.away,true);
  }
  const ledger=s.table.realm.wildGestations;
  A.ok(Object.values(ledger).some(g=>
   g.outcome==='born'&&g.offspringCount>=1&&g.birthIds?.length===g.offspringCount));
  const publicData=JSON.stringify({
   world:R.act(s,{system:'world',operation:'realmStatus',params:{}}),
   memories:rule(s,'wildMemoriesStatus')
  });
  A.ok(!publicData.includes('wildGestations'));
  A.ok(!publicData.includes('birthHash'));
  A.ok(!publicData.includes('parentIds'));
  A.ok(!publicData.includes('offspringCount'));
  // #189: use the SAME genuine starting world in an isolated candidate.
  // Existing parents retain their immutable v1 first-life sources; the
  // actual independent gestation owner must give new children v2 aptitude,
  // with explicitly unavailable parental anchors, not regenerated parents.
  const candidate=E.importGame(start);
  candidate.mechanicsVersion=2;candidate.table.realm.mechanicsVersion=2;
  W.advance(candidate,180);
  const G=require('../world/beast-grouped-potential');
  const newborns=Object.values(candidate.beasts).filter(b=>b.wildBirth?.origin===Births.ORIGIN);
  A.ok(newborns.length,'candidate original natural reproduction must occur');
  for(const b of newborns){
   A.equal(b.individualLife.source.potentialVersion,2);
   A.equal(b.groupedPotential.source.kind,'native-birth');
   A.equal(b.groupedPotential.source.birthHash,b.wildBirth.birthHash);
   A.ok(G.verify(candidate,b),'private natal source replays exactly');
   A.ok(Object.values(b.groupedPotential.provenance).every(x=>x==='prior-missing-parent-anchors'));
   A.deepEqual(b.groupedPotential.source.parents.map(p=>p.actorId),b.wildBirth.source.parentIds);
   A.ok(b.groupedPotential.source.parents.every(p=>p.seal===null));
   A.equal(b.owner,null);A.equal(b.consent,false);A.equal(b.level,1);
   A.deepEqual(b.techniques,[]);
   const damaged=structuredClone(candidate),d=damaged.beasts[b.id];
   d.groupedPotential.anchors.somatic=0;
   A.equal(G.verify(damaged,d),false);
   A.throws(()=>Births.updateAge(damaged,damaged.table.realm.wildReproductionLastDay),/grouped native birth potential failed/);
  }
  for(const id of parents)A.equal(Object.hasOwn(candidate.beasts[id],'groupedPotential'),false);
  A.throws(()=>E.exportGame(candidate),/Unsupported mechanics version/);
  console.log('P1 native birth candidate PASS: '+newborns.length+' independently born grouped offspring, legacy parent anchors remain unavailable');
  successful={s,parents,babies};break;
 }
 A.ok(successful,'real observed adult conspecifics sometimes independently reproduce');
 A.equal(failedChance,true,'fertility and survival never compel a successful birth');
 const {s,babies}=successful,target=babies[0];
 const saved=E.exportGame(s),clone=E.importGame(saved);
 A.deepEqual(clone.beasts[target.id],target,
  'actual newborn with private ancestry survives a full checkpoint');
 // Once naturally present in its real habitat, an offspring has a small
 // ordinary encounter chance, not a guaranteed summoned companion.
 const location=target.location;
 if(s.world.location!==location){const travel=E.dispatch(s,'travel '+location);A.equal(travel.ok,true);}
 let met=false;
 for(let attempts=0;attempts<90;attempts++){
  A.equal(E.dispatch(s,'explore').ok,true);
  if(s.encounter.beastId===target.id){met=true;break;}
  A.equal(E.dispatch(s,'leave').ok,true);
 }
 A.equal(met,true,'a genuinely existing born child may be met in an ordinary local habitat');
 A.equal(target.id,s.encounter.beastId);
 A.equal(target.individualLife.witnessed.length,0,
  'the first visual encounter is not proof of a personal behavioural watch');
 A.equal(target.owner,null);
 if(!s.encounter.threat){
  const observation=rule(s,'watchWildBeast');
  A.equal(observation.watched,true);
  A.equal(target.individualLife.witnessed.length,1);
 }
 A.equal(s.player.partnerIds.length,0);
}
{
 // Isolated owner-level fixture: two separately witnessed fresh candidate
 // founders in a common starting ecology, before any gestation/contact.
 // No existing campaign, historical ancestry or live v2 dispatch modified.
 const G=require('../world/beast-grouped-potential');
 let proved=false;
 for(let seed=819100;seed<819160&&!proved;seed++){
  const {s,parents,candidateParents}=pair(seed,'fenfox',true);
  const candidate=structuredClone(s);candidate.mechanicsVersion=2;candidate.table.realm.mechanicsVersion=2;
  for(const id of parents){
   const record=candidateParents[id],b=candidate.beasts[id];
   A.equal(record.id,id);
   A.equal(record.species,b.species);
   A.equal(record.individualLife.source.witnessHash,b.individualLife.source.witnessHash);
   A.deepEqual(record.individualLife.witnessed,b.individualLife.witnessed);
   // Preserve actual post-encounter location, physiology and behaviour.
   // Substitute only the original alternate founder-life record in this
   // isolated test fixture, never an existing character's actual save.
   b.individualLife=record.individualLife;b.groupedPotential=record.groupedPotential;
   A.ok(G.verify(candidate,b));
  }
  A.ok(!Object.keys(candidate.table.realm.wildGestations||{}).length);
  A.ok(!Object.keys(candidate.table.realm.wildRelations||{}).length);
  if(Births._debug.role(candidate,candidate.beasts[parents[0]])===
     Births._debug.role(candidate,candidate.beasts[parents[1]]))continue;
  const duplicate=structuredClone(candidate);
  W.advance(candidate,180);
  const born=Object.values(candidate.beasts).filter(b=>b.wildBirth?.origin===Births.ORIGIN&&
   b.wildBirth.source.parentIds.every(id=>parents.includes(id)));
  if(!born.length)continue;
  W.advance(duplicate,180);
  for(const b of born){
   A.ok(G.verify(candidate,b));
   A.deepEqual(b.groupedPotential,duplicate.beasts[b.id].groupedPotential);
   A.ok(Object.values(b.groupedPotential.provenance).every(v=>['parental','independent-prior'].includes(v)));
   A.deepEqual(b.groupedPotential.source.parents.map(p=>p.seal),
    b.wildBirth.source.parentIds.map(id=>candidate.beasts[id].groupedPotential.seal));
   A.equal(b.owner,null);A.equal(b.consent,false);A.deepEqual(b.techniques,[]);
   const tampered=structuredClone(candidate),p=tampered.beasts[parents[0]];
   p.groupedPotential.anchors.somatic=0;
   A.equal(G.verify(tampered,tampered.beasts[b.id]),false);
   const missing=structuredClone(candidate);delete missing.beasts[parents[1]].groupedPotential;
   A.equal(G.verify(missing,missing.beasts[b.id]),false);
   const wrongSpecies=structuredClone(candidate);wrongSpecies.beasts[parents[1]].individualLife.species='stonehare';
   A.equal(G.verify(wrongSpecies,wrongSpecies.beasts[b.id]),false);
  }
  A.ok(born.some(b=>Object.values(b.groupedPotential.provenance).includes('parental')));
  proved=true;
  console.log('P1 verified native parents PASS: '+born.length+' natural offspring with source-verified H1 parent influence, deterministic replay and ancestor tamper rejection');
 }
 A.ok(proved,'actual ecology and original gestation must produce an H1-informed litter');
}
{
 const {s}=pair(819004);
 const dir=FS.mkdtempSync(Path.join(OS.tmpdir(),'bb-wild-generation-'));
 try{
  const file=Path.join(dir,'save.json');FS.writeFileSync(file,E.exportGame(s)+'\n');
  const old=FS.readFileSync(file,'utf8');
  const req={id:'wild_memory_status_4001',mode:'rule',system:'world',
   operation:'wildMemoriesStatus',params:{}};
  A.equal(Turn.execute(file,req).applied,false);
  A.equal(FS.readFileSync(file,'utf8'),old);
  A.throws(()=>Turn.execute(file,{id:'births_fake_4001',mode:'rule',
   system:'world',operation:'wildBirth',params:{parents:['beast_1','beast_2']}}),
   /Unsupported rule operation/);
  A.equal(FS.readFileSync(file,'utf8'),old);
 }finally{FS.rmSync(dir,{recursive:true,force:true});}
}
console.log('Real individual conspecifics can conceive, gestate, produce persistently sourced young, mature naturally and be encountered without forced mating, aging, ranks or bonds');
