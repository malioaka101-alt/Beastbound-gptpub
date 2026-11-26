'use strict';
// #11 — Arcane V–IX built on the ONE original Mana Core and Circle profile.
// Stage is earned architecture, not a spell, borrowed beast organ, mindreading,
// universal physical law, obedient population or an instant network connection.
const Crypto=require('node:crypto'),E=require('../engine.js'),C=require('./core'),
 Build=require('./build'),Dynamic=require('./arcane-dynamic-architecture'),
 Cosmology=require('../world/cosmology-ledger'),Places=require('../world/lived-places');
const ORIGIN='source-earned-advanced-arcane-circles-v1',
 MAP='witnessed-individual-higher-arcane-architecture-v1',
 PRACTICE='witnessed-higher-arcane-physical-calibration-v1',
 TEST='witnessed-higher-arcane-independent-countertest-v1',
 REPAIR='witnessed-higher-arcane-overload-recovery-v1';
const SPEC=Object.freeze({
 5:{name:'Field Projection',kind:'field',dc:21,minuteCost:5,
  basis:'A real observed local output field with measured range, ambient support and independently contestable interference',
  sourceFields:['measuredRadius','ambientCounter']},
 6:{name:'Living Lattice',kind:'tissue',dc:22,minuteCost:6,
  basis:'Existing individually examined biological nerve or magical tissue architecture, no invented organ',
  sourceFields:['existingTissue','nerveResponse']},
 7:{name:'Astral Architecture',kind:'astral',dc:23,minuteCost:7,
  basis:'Independently observed spiritual or astral-layer interference and an intact individual identity boundary',
  sourceFields:['layerMeasurement','identityProtection']},
 8:{name:'Law Interpretation',kind:'law',dc:24,minuteCost:8,
  basis:'A real established and locally measured supernatural law, not a hypothesis promoted to cosmic truth',
  sourceFields:['lawManifestation','observedLawLimit']},
 9:{name:'World Circuit',kind:'network',dc:25,minuteCost:9,
  basis:'An individually observed local physical Mana network with isolation and actual feedback failure bounds',
  sourceFields:['physicalNetwork','feedbackIsolation']}
});
const Law=require('./higher-architecture-shared-original-law');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const int=(x,a=0,b=1000000000)=>Number.isInteger(x)&&x>=a&&x<=b;
const prose=(x,a=12,b=900)=>typeof x==='string'&&x.trim().length>=a&&x.trim().length<=b;
const only=(p,ks)=>p&&typeof p==='object'&&!Array.isArray(p)&&
 Object.keys(p).every(k=>ks.includes(k));
const required=c=>{if(!SPEC[c])throw Error('Only the original Fifth–Ninth Arcane Circle structures can be developed here');return SPEC[c];};
function worldPlace(s){const p=Places.location(s);if(!p)throw Error('An established physical site is needed for honest Arcane work');return p;}
function scene(s,index,origin,circle){
 if(!int(index,0,s.log.length-1))throw Error('An earlier original local Arcane examination is required');
 const event=s.log[index],d=event?.details;
 if(event?.type!=='story'||d?.origin!==origin||
  d.circle!==circle||d.location!==s.world.location||
  !prose(event.text,15,900))
  throw Error('An independent witnessed physical Arcane source at this actual place is missing');
 return structuredClone(event);
}
function originalLaw(s,ref){
 if(!ref||!only(ref,['planeId','domain'])||
  !prose(ref.planeId,3,80)||!prose(ref.domain,3,100))
  throw Error('Law Interpretation requires a real identified previously established cosmological law');
 const reg=Cosmology.peek(s)||Cosmology.seed();
 Cosmology.validate(reg,s);
 const f=reg.planes?.[ref.planeId]?.facts?.find(x=>
  x.domain===ref.domain&&x.kind==='law');
 if(!f)return null;
 return {planeId:ref.planeId,domain:ref.domain,
  statement:f.statement,seal:f.seal,kind:f.kind};
}
function entryFor(s,stage){
 return s.table?.arcaneArchitecture?.higherCircles?.circles?.[stage];
}
function previous(s,stage){
 const a=s.player?.arcane;
 if(!a||a.circles!==stage-1||!a.coreIgnited||s.battle||s.encounter)
  throw Error('An actually earned previous Arcane Circle, intact Mana Core and a safe practice setting are required');
 if(stage===5){
  if(!Dynamic.verify(s)||!s.table?.arcaneArchitecture?.dynamicFourth?.transitions?.some(x=>x.source?.formed))
   throw Error('The previously constructed Fourth Dynamic Circle lacks original genuine source evidence');
  return s.table.arcaneArchitecture.dynamicFourth.transitions.find(x=>x.source.formed).seal;
 }
 if(!verify(s))throw Error('The saved prior higher Circle source and its structural receipts were altered');
 const e=entryFor(s,stage-1);
 if(!e?.transition?.source?.formed)
  throw Error('The preceding Circle is not a genuinely earned structural transformation');
 return e.transition.seal;
}

// Isolated v2: same original field owner, distinct component evidence.
// Later stages remain blocked until their own physical scopes are verified.
const Depth=require('./arcane-architecture-depth'),Response=require('./capability-response');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),candidate=s=>s.mechanicsVersion===2;
const actor=s=>s.player.capabilityProfile.grouped.source.actorId;
function fourthRoot(s){return Dynamic.candidateReplay(s,require('./arcane-early-capability').matrixRoot(s));}
function witnessed(s,e,origin,minute,site){
 return e?.type==='story'&&e.details?.origin===origin&&e.details.actorId===actor(s)&&
  e.details.location===site&&e.day===E.day({world:{minutes:minute}})&&e.time===E.clock({world:{minutes:minute}})&&prose(e.text,15,900);
}
function fieldInitial(s,base,x){
 const d=x.witness?.details,prior=base.earnedFourth;
 if(!prior||x.stage!==5||x.kind!=='field'||x.predecessor!==prior.sourceSeal||
  !int(x.minute,prior.completedMinute,s.world.minutes)||!witnessed(s,x.witness,MAP,x.minute,x.location)||
  d.circle!==5||d.kind!=='field'||d.priorFormationSeal!==prior.sourceSeal||d.existingChannels!==Build.arcaneProfile(4).channels||
  !Depth.valid(5,'map',d,null,Build.arcaneProfile(4).channels)||
  d.measuredRadiusMetres!==d.architectureScope.radiusMetres||d.noAutomaticFieldEffect!==true||
  !SPEC[5].sourceFields.every(k=>prose(d[k],24,900))||!prose(d.countertest,24,900))
  throw Error('Actual measured Fifth Circle field scope and original Fourth Circle source required');
 return Depth.initial(5,d,Build.arcaneProfile(4).channels);
}
function tissueProof(s,d){
 const anatomy=require('./meridian-physique-capability').anatomy(s,d?.anatomySource);
 if(d.architectureScope?.tissueId!==anatomy.tissueKey.replace(/:/g,'-')||
  d.actualExistingTissueAndManaCompatibility!==true||d.noNewTraitOrganOrExternalConduit!==true||
  !prose(d.actualNerveOrSensoryResponse,24,900)||!prose(d.biologicalOverloadLimit,24,900))
  throw Error('Actual existing Arcane tissue and biological overload source required');
 return anatomy;
}
function astralProof(s,d,minute,actorId=actor(s)){
 const registry=Cosmology.peek(s)||Cosmology.seed();Cosmology.validate(registry,s);
 const plane=registry.planes[d?.architectureScope?.layerId];
 if(!plane||!['spirit','astral'].includes(plane.category)||plane.recordedMinute>minute||
  d.astralLayerOriginHash!==plane.originHash||d.identityActorId!==actorId||
  d.noTransitOrSoulControl!==true||d.noAutomaticAstralEffect!==true||
  !prose(d.actualLocalLayerResponse,24,900)||!prose(d.actualIdentityBoundary,24,900)||!prose(d.actualSafeDisconnection,24,900))
  throw Error('Actual established spiritual or astral layer, personal identity and safe disconnection required');
 // This proves bounded architecture at a witnessed local interaction, not
 // a discovered route, automatic portal, remote observation or soul power.
 return {layerId:plane.id,layerOriginHash:plane.originHash,identityActorId:actorId,noTransitOrSoulControl:true};
}
function lawProof(s,d,minute,site,ref){
 const law=originalLaw(s,ref),registry=Cosmology.peek(s)||Cosmology.seed();
 const fact=law&&registry.planes[law.planeId].facts.find(f=>f.seal===law.seal);
 const radius=d?.lawAreaRadiusMetres,scope=law&&Number.isSafeInteger(radius)&&radius>0&&
  'law-'+hash({lawSeal:law.seal,site,radius}).slice(0,32);
 if(!fact||fact.recordedMinute>minute||registry.planes[law.planeId].recordedMinute>minute||
  d.lawSeal!==law.seal||d.architectureScope?.lawScopeId!==scope||d.location!==site||
  d.noLawRewriteOrAutomaticSpell!==true||!prose(d.lawManifestation,24,900)||!prose(d.observedLawLimit,24,900)||
  !prose(d.actualEnergySupplyBoundary,24,900)||!prose(d.actualLocalCounterexample,24,900))
  throw Error('Actual established local supernatural law, bounded area, energy and counterexample required');
 return {lawRef:structuredClone(ref),lawSeal:law.seal,lawScopeId:scope,site,radiusMetres:radius,noLawRewriteOrAutomaticSpell:true};
}
// A witnessed local topology, not an owned environmental reserve. The
// GM establishes the existing network in the actual place; never infer
// one just from an atlas entry, a Circle number or a network's name.
function networkProof(s,d,minute,site){
 const n=d?.networkTopology,loc=Places.location(s,site),id=v=>typeof v==='string'&&/^[a-z][a-z0-9_-]{2,63}$/.test(v);
 if(!loc||d.location!==site||!n||!only(n,['nodes','edges','interfaceNode'])||
  !Array.isArray(n.nodes)||n.nodes.length<3||n.nodes.length>32||!n.nodes.every(id)||new Set(n.nodes).size!==n.nodes.length||
  !n.nodes.includes(n.interfaceNode)||!Array.isArray(n.edges)||n.edges.length<n.nodes.length||n.edges.length>64||
  !n.edges.every(e=>Array.isArray(e)&&e.length===2&&e[0]!==e[1]&&e.every(k=>n.nodes.includes(k)))||
  new Set(n.edges.map(e=>[...e].sort().join('|'))).size!==n.edges.length||
  d.actualExistingNetwork!==true||d.noAutomaticNetworkControlOrEnergyDraw!==true||
  !['physicalNetwork','feedbackIsolation','networkIsolation','actualCouplingResponse','actualCollapseBoundary','actualSafeWithdrawal','actualAccessAndEnergyLimit'].every(k=>prose(d[k],24,900)))
  throw Error('Actual existing local Mana network, connected topology and bounded collapse evidence required');
 const seen=new Set([n.interfaceNode]);let change=true;
 while(change){change=false;for(const [a,b] of n.edges)if(seen.has(a)!==seen.has(b)){seen.add(a);seen.add(b);change=true;}}
 const topology={nodes:[...n.nodes].sort(),edges:n.edges.map(e=>[...e].sort()).sort((a,b)=>a.join('|').localeCompare(b.join('|'))),interfaceNode:n.interfaceNode},
  siteProof=Places.originalSiteProof(s,site),region=Places.verifiedSiteRegion(site,siteProof),
  networkId='network-'+hash({site,topology}).slice(0,32);
 if(seen.size!==n.nodes.length||!region||siteProof&&siteProof.founding.worldMinute>minute||
  d.architectureScope?.networkId!==networkId)
  throw Error('Actual existing local Mana network, connected topology and bounded collapse evidence required');
 return {networkId,site,region,siteProof,topology,noAutomaticNetworkControlOrEnergyDraw:true};
}
// Reuse the original stage-specific evidence law for post-formation control.
// The caller supplies only an already verified formation and current witness.
function structuralScopeProof(s,stage,d,minute,formed){
 if(stage===7)return eq(astralProof(s,d,minute),formed.layer);
 if(stage===8)return eq(lawProof(s,d,minute,formed.law.site,formed.law.lawRef),formed.law);
 if(stage===9)return eq(networkProof(s,d,minute,formed.network.site),formed.network);
 return false;
}
function scopeMatches(s,stage,d,arch,x,minute){
 if(stage===5)return d.noAutomaticFieldEffect===true&&d.measuredRadiusMetres===arch.scope.radiusMetres;
 if(stage===6)return eq(tissueProof(s,d),x.candidateTissue);
 if(stage===7)return eq(astralProof(s,d,minute),x.candidateAstral);
 if(stage===8)return eq(lawProof(s,d,minute,x.location,x.lawRef),x.candidateLaw);
 if(stage===9)return eq(networkProof(s,d,minute,x.location),x.candidateNetwork);
 return false;
}
function stageInitial(s,base,x){
 if(x.stage===5)return fieldInitial(s,base,x);
 const d=x.witness?.details;
 if(x.stage===9){
  const prior=base.earnedEighth,loc=Places.location(s,x.location);
  if(!prior||x.kind!=='network'||x.predecessor!==prior.sourceSeal||!int(x.minute,prior.completedMinute,s.world.minutes)||
   !witnessed(s,x.witness,MAP,x.minute,x.location)||d.circle!==9||d.kind!=='network'||d.priorFormationSeal!==prior.sourceSeal||
   !loc||x.placeId!==loc.id||x.siteName!==loc.name||d.existingChannels!==Build.arcaneProfile(8).channels||
   !Depth.valid(9,'map',d,null,Build.arcaneProfile(8).channels)||!prose(d.countertest,24,900)||
   !eq(networkProof(s,d,x.minute,x.location),x.candidateNetwork))
   throw Error('Actual Ninth Circle network scope and original Eighth Circle source required');
  return Depth.initial(9,d,Build.arcaneProfile(8).channels);
 }
 if(x.stage===8){
  const prior=base.earnedSeventh,law=originalLaw(s,x.lawRef);
  if(!prior||x.kind!=='law'||x.predecessor!==prior.sourceSeal||!int(x.minute,prior.completedMinute,s.world.minutes)||
   !witnessed(s,x.witness,MAP,x.minute,x.location)||d.circle!==8||d.kind!=='law'||d.priorFormationSeal!==prior.sourceSeal||
   d.existingChannels!==Build.arcaneProfile(7).channels||!Depth.valid(8,'map',d,null,Build.arcaneProfile(7).channels)||
   !law||x.lawHash!==hash(law)||!prose(d.countertest,24,900)||!eq(lawProof(s,d,x.minute,x.location,x.lawRef),x.candidateLaw))
   throw Error('Actual Eighth Circle law scope and original Seventh Circle source required');
  return Depth.initial(8,d,Build.arcaneProfile(7).channels);
 }
 if(x.stage===7){
  const prior=base.earnedSixth;
  if(!prior||x.kind!=='astral'||x.predecessor!==prior.sourceSeal||!int(x.minute,prior.completedMinute,s.world.minutes)||
   !witnessed(s,x.witness,MAP,x.minute,x.location)||d.circle!==7||d.kind!=='astral'||d.priorFormationSeal!==prior.sourceSeal||
   d.existingChannels!==Build.arcaneProfile(6).channels||!Depth.valid(7,'map',d,null,Build.arcaneProfile(6).channels)||
   !SPEC[7].sourceFields.every(k=>prose(d[k],24,900))||!prose(d.countertest,24,900)||!eq(astralProof(s,d,x.minute),x.candidateAstral))
   throw Error('Actual Seventh Circle astral scope and original Sixth Circle source required');
  return Depth.initial(7,d,Build.arcaneProfile(6).channels);
 }
 const prior=base.earnedFifth;
 if(x.stage!==6||x.kind!=='tissue'||!prior||x.predecessor!==prior.sourceSeal||
  !int(x.minute,prior.completedMinute,s.world.minutes)||!witnessed(s,x.witness,MAP,x.minute,x.location)||
  d.circle!==6||d.kind!=='tissue'||d.priorFormationSeal!==prior.sourceSeal||d.existingChannels!==Build.arcaneProfile(5).channels||
  !Depth.valid(6,'map',d,null,Build.arcaneProfile(5).channels)||
  !SPEC[6].sourceFields.every(k=>prose(d[k],24,900))||!prose(d.countertest,24,900)||
  !eq(tissueProof(s,d),x.candidateTissue))
  throw Error('Actual existing Sixth Circle tissue scope and original Fifth Circle source required');
 return Depth.initial(6,d,Build.arcaneProfile(5).channels);
}
function snapshot(s,r,e,kind){
 const p=s.player,a=p.arcane,b=s.table?.combatants?.player,d=e.details,stage=r.source.stage;
 if(!b||b.status!=='ok'||b.stamina!==p.stamina||b.ward||b.candidateMeridianReinforcement||b.wounds.some(n=>n>0)||p.conditions?.length||
  s.table?.activeTacticalPursuit||!witnessed(s,e,kind==='practice'?PRACTICE:kind==='repair'?REPAIR:TEST,s.world.minutes,s.world.location)||
  d.circle!==stage||d.designSeal!==r.seal||!scopeMatches(s,stage,d,r.architecture,r.source,s.world.minutes)||
  !Depth.valid(stage,kind,d,r.architecture,Build.arcaneProfile(stage-1).channels))
  throw Error('Current actual Arcane component, original scope and safe canonical body required');
 return {actorId:actor(s),location:s.world.location,designSeal:r.seal,
  intelligence:p.attributes.int,rank:p.skills.arcana.rank,stabilityBefore:a.coreStability,
  rngBefore:s.rngState,manaBefore:p.mana,staminaBefore:p.stamina,maxManaBefore:p.maxMana,skillBefore:structuredClone(p.skills.arcana)};
}
function finish(s,b,check){
 require('./earned-practice').award(s,{skill:'arcana',check,risky:true});
 return {...b,rngAfter:s.rngState,manaAfter:s.player.mana,staminaAfter:s.player.stamina,maxManaAfter:s.player.maxMana,
  stabilityAfter:s.player.arcane.coreStability,skillAfter:structuredClone(s.player.skills.arcana)};
}
function candidateReplay(s,base){
 const a=s.player.arcane,l=s.table?.arcaneArchitecture?.higherCircles;
 if(!l){if(a.circles>=5)throw Error('Original candidate Fifth Circle formation missing');return base;}
 if(l.origin!==ORIGIN||!l.circles||Array.isArray(l.circles)||!Object.hasOwn(l.circles,'5')||Object.keys(l.circles).some(k=>!['5','6','7','8','9'].includes(k)))
  throw Error('Original candidate Fifth Circle field, check or resource proof differs');
 let result=base;
 for(const stage of [5,6,7,8,9]){
  const r=l.circles[stage];
  if(!r){if(a.circles>=stage)throw Error('Original candidate higher Circle formation missing');continue;}
  if(stage===6&&!result.earnedFifth)throw Error('Original candidate Fifth Circle must precede Living Lattice');
  if(stage===7&&!result.earnedSixth)throw Error('Original candidate Sixth Circle must precede Astral Architecture');
  if(stage===8&&!result.earnedSeventh)throw Error('Original candidate Seventh Circle must precede Law Interpretation');
  if(stage===9&&!result.earnedEighth)throw Error('Original candidate Eighth Circle must precede World Circuit');
  result=replayStage(s,result,r,stage);
 }
 return result;
}
function replayStage(s,base,r,stage){
 const a=s.player.arcane,need=v=>{if(!v)throw Error(stage===5?'Original candidate Fifth Circle field, check or resource proof differs':stage===6?'Original candidate Sixth Circle tissue, check or resource proof differs':stage===7?'Original candidate Seventh Circle astral, check or resource proof differs':stage===8?'Original candidate Eighth Circle law, check or resource proof differs':'Original candidate Ninth Circle network, check or resource proof differs');};
 const H=require('./arcane-hollow-crown'),hollow=H.playerAnatomy(s);
 const x=r?.source;
 need(r?.origin===ORIGIN&&x?.origin===ORIGIN&&x.stage===stage&&x.kind===SPEC[stage].kind&&r.seal===hash(x)&&x.witnessHash===hash(x.witness)&&
  prose(x.design,30,900)&&prose(x.channelModel,25,900)&&prose(x.interference,25,900)&&prose(x.safety,25,900)&&
  x.grantsNoSpell===true&&(stage===8?!!x.lawRef&&typeof x.lawHash==='string':x.lawRef===null&&x.lawHash===null)&&Array.isArray(r.attempts)&&Array.isArray(r.repairs)&&Array.isArray(r.tests));
 const arch=stageInitial(s,base,x),used=new Set([x.witnessHash]);let last=x.minute,strain=0,formed=null;
 const events=[...r.attempts.map(row=>({row,kind:'practice'})),...r.repairs.map(row=>({row,kind:'repair'})),...r.tests.map(row=>({row,kind:'form'}))].sort((u,v)=>u.row.source.minute-v.row.source.minute);
 need(events.length<=1024);
 for(const {row,kind} of events){
  const t=row.source,b=t.candidate,d=t.witness?.details;
  need(!formed&&row.origin===ORIGIN&&t.origin===ORIGIN&&row.seal===hash(t)&&t.stage===stage&&t.kind===(kind==='form'?'test':kind)&&
   int(t.minute,last,s.world.minutes)&&int(t.minutes,kind==='form'?30:15,480)&&t.minute+t.minutes<=s.world.minutes&&
   b?.actorId===actor(s)&&b.designSeal===r.seal&&d?.designSeal===r.seal&&d.circle===stage&&
   witnessed(s,t.witness,kind==='practice'?PRACTICE:kind==='repair'?REPAIR:TEST,t.minute,b.location)&&
   t.witnessHash===hash(t.witness)&&!used.has(t.witnessHash)&&scopeMatches(s,stage,d,arch,x,t.minute)&&Depth.valid(stage,kind,d,arch,Build.arcaneProfile(stage-1).channels)&&
   int(b.intelligence,1,30)&&int(b.rank,0,5)&&b.rank===b.skillBefore?.rank&&int(b.stabilityBefore,kind==='repair'?1:35,100)&&int(b.rngBefore,1,0xffffffff));
  const law=Law.arcaneHigher(SPEC[stage],kind,t.minutes,b.intelligence,b.rank,b.stabilityBefore),rng={rngState:b.rngBefore},
   roll=C.die(rng),check={dice:[roll],...C.resolvedCheck(roll,law.modifier,law.dc)},skill=structuredClone(b.skillBefore);
  E.applySkillPractice(skill,check.success?2:1,Math.floor(t.minute/8640));
  const before=Depth.total(arch),after=Law.arcaneState(stage,kind,0,strain,b.stabilityBefore,check);
  need(eq(check,t.check)&&t.roll===roll&&b.rngAfter===rng.rngState&&eq(skill,b.skillAfter)&&
   t.checkEvent?.type==='roll'&&t.checkEventHash===hash(t.checkEvent)&&eq(t.checkEvent.details,check)&&t.checkEvent.day===t.witness.day&&t.checkEvent.time===t.witness.time&&
   t.manaSpent===law.energy&&t.staminaSpent===law.stamina&&int(b.manaBefore,law.energy,100000)&&int(b.staminaBefore,law.stamina,100000)&&
   int(b.maxManaBefore,b.manaBefore,100000)&&(!hollow||b.maxManaBefore===H.formedCapacity(hollow,stage-1))&&b.manaAfter===b.manaBefore-law.energy&&b.staminaAfter===b.staminaBefore-law.stamina&&b.stabilityAfter===after.stability&&
   b.maxManaAfter===(kind==='form'&&check.success?(hollow?H.formedCapacity(hollow,stage):Math.max(b.maxManaBefore,Build.arcaneProfile(stage).mana)):b.maxManaBefore));
  if(kind==='practice'){
   need(strain<5&&prose(d.measuredResponse,24,900)&&prose(d.resistance,24,900));
   const score=Response.profile(s,Depth.aptitude(stage,d.architectureComponent)).score,
    change=Depth.correction(stage,arch,d,check,score,require('./meridian-web-capability').response);
   need(eq(t.candidateResponse,change)&&t.earned===change.correction/1000&&t.strainAdded===after.strain-strain&&t.points===Depth.apply(arch,change));
  }else if(kind==='repair'){
   need(strain>0&&prose(d.examinedFailure,24,900)&&prose(d.restorativeGeometry,24,900)&&t.strainBefore===strain&&t.strainAfter===after.strain);
  }else{
   need(before===6&&strain<=2&&t.pointsAtAttempt===6&&t.strainAtAttempt===strain&&t.formed===check.success&&prose(d.independentCountertest,24,900)&&prose(d.limitObserved,24,900));
   if(check.success){
    const p=Build.arcaneProfile(stage);
    need(eq(t.capacity,{oldMana:b.manaBefore,newMana:b.manaAfter,oldMax:b.maxManaBefore,newMax:b.maxManaAfter,channels:p.channels,intake:p.intake,prepared:p.prepared,complexity:p.maxComplexity}));
    formed=row;
   }else need(t.capacity===null);
  }
  strain=after.strain;last=t.minute+t.minutes;used.add(t.witnessHash);
 }
 need(eq(r.architecture,arch)&&r.points===Depth.total(arch)&&r.strain===strain&&eq(r.transition,formed)&&!!formed===(a.circles>=stage));
 const key=stage===5?'fieldArchitecture':stage===6?'livingLattice':stage===7?'astralArchitecture':stage===8?'lawInterpretation':'worldCircuit',earnedKey=stage===5?'earnedFifth':stage===6?'earnedSixth':stage===7?'earnedSeventh':stage===8?'earnedEighth':'earnedNinth',
  result={...base,[key]:{scope:arch.scope,components:arch.components,points:r.points,strain:r.strain,sourceSeal:r.seal,formed:!!formed,
   ...(stage===5?{noAutomaticFieldEffect:true}:stage===6?{anatomy:structuredClone(x.candidateTissue),noNewTraitOrganOrExternalConduit:true}:stage===7?{layer:structuredClone(x.candidateAstral),noAutomaticAstralEffect:true}:stage===8?{law:structuredClone(x.candidateLaw),noLawRewriteOrAutomaticSpell:true}:{network:structuredClone(x.candidateNetwork),noAutomaticNetworkControlOrEnergyDraw:true})}};
 if(!formed)return result;
 if(a.circles===stage)need(a.higherGeometry===x.design);
 const quality=Math.min(({exceptional:1000,strong:850,success:650})[formed.source.check.degree]||0,formed.source.candidate.stabilityBefore*10);
 need(quality>0);
 const v={...base.relativePermille},delta=stage===5?[75000,5625,250000,45/75]:stage===6?[400000,21250,1700000,20/45]:stage===7?[4500000,156250,48000000,6/20]:stage===8?[95000000,1687500,9950000000,1/6]:[9900000000,10625000,9990000000000,.1/1];
 for(const [k,j] of [['force',0],['speed',1],['impactTolerance',2]]){
  v[k]+=Number(BigInt(delta[j])*BigInt(quality)/1000n);need(Number.isSafeInteger(v[k]));
 }
 v.latency=Math.max(1,Math.ceil(v.latency*(1-(1-delta[3])*quality/1000)));
 const scope=structuredClone(arch.scope),completedMinute=formed.source.minute+formed.source.minutes;
 const milestone=stage===5?{fieldMatrix:{name:'Field-Matrix Coherence',after:5,completedMinute,sourceSeals:[...r.attempts.filter(t=>t.source.check.success&&t.source.candidateResponse.complete).map(t=>t.seal),formed.seal],scope,noAutomaticFieldEffect:true}}:stage===7?{astralCircuit:{name:'Astral Circuit Synthesis',after:7,completedMinute,sourceSeals:[...r.attempts.filter(t=>t.source.check.success&&t.source.candidateResponse.complete).map(t=>t.seal),formed.seal],scope,noAutomaticAstralEffect:true}}:{};
 return {...result,relativePermille:v,earnedEarlyStructures:[...base.earnedEarlyStructures,'circle'+stage],...milestone,
  [earnedKey]:{sourceSeal:formed.seal,completedMinute,quality,scope,designSeal:r.seal,...(stage===6?{anatomy:structuredClone(x.candidateTissue)}:stage===7?{layer:structuredClone(x.candidateAstral)}:stage===8?{law:structuredClone(x.candidateLaw)}:stage===9?{network:structuredClone(x.candidateNetwork)}:{})},laterFormationQuality:quality,laterCalibration:'candidate-D14-higher-four-channel-v1'};
}

function verify(s){
 if(candidate(s)){candidateReplay(s,fourthRoot(s));return true;}
 const a=s.player?.arcane,ledger=s.table?.arcaneArchitecture?.higherCircles;
 if(!ledger)return (a?.circles||0)<5;
 if(ledger.origin!==ORIGIN||!ledger.circles||
  Array.isArray(ledger.circles)||typeof ledger.circles!=='object')
  return false;
 let predecessor=s.table?.arcaneArchitecture?.dynamicFourth?.transitions?.find(x=>x.source?.formed)?.seal;
 if(!predecessor||!Dynamic.verify(s))return false;
 let maxFormed=4,seenStop=false;
 for(let stage=5;stage<=9;stage++){
  const z=ledger.circles[stage];
  if(!z)continue;
  const x=z?.source,spec=SPEC[stage];
  if(stage>maxFormed+1||z.origin!==ORIGIN||
   !x||z.seal!==hash(x)||x.origin!==ORIGIN||
   x.stage!==stage||x.kind!==spec.kind||
   x.predecessor!==predecessor||
   !prose(x.design,30,900)||!prose(x.channelModel,25,900)||
   !prose(x.interference,25,900)||!prose(x.safety,25,900)||
   !int(x.minute,0,s.world.minutes)||!x.witness||
   x.witnessHash!==hash(x.witness)||
   x.witness.details?.origin!==MAP||
   x.witness.details?.circle!==stage||
   x.witness.details?.kind!==spec.kind||
   !spec.sourceFields.every(f=>prose(x.witness.details?.[f],24,900))||
   !Array.isArray(z.attempts)||!Array.isArray(z.repairs)||
   !Array.isArray(z.tests)||!int(z.points,0,6)||
   !int(z.strain,0,100))
   return false;
  if(stage===8){
   const l=originalLaw(s,x.lawRef);
   if(!l||x.lawHash!==hash(l))return false;
  }
  if(stage===9&&(!x.placeId||!x.siteName||
   !prose(x.witness.details?.networkIsolation,24,900)))
   return false;
  const used=new Set(),ordered=[
   ...z.attempts.map(r=>({kind:'practice',r})),
   ...z.repairs.map(r=>({kind:'repair',r})),
   ...z.tests.map(r=>({kind:'test',r}))
  ].sort((u,v)=>u.r.source.minute-v.r.source.minute);
  let points=0,strain=0,completed=null,last=x.minute;
  for(const {kind,r} of ordered){
   const t=r?.source;
   if(r?.origin!==ORIGIN||!t||r.seal!==hash(t)||
    t.origin!==ORIGIN||t.kind!==kind||t.stage!==stage||
    !int(t.minute,last,s.world.minutes)||!int(t.minutes,15,480)||
    !int(t.manaSpent,1,100)||!int(t.staminaSpent,1,20)||
    !int(t.roll,1,20)||t.check?.roll!==t.roll||
    !t.checkEvent||t.checkEventHash!==hash(t.checkEvent)||
    t.checkEvent.type!=='roll'||hash(t.checkEvent.details)!==hash(t.check)||
    !t.witness||t.witnessHash!==hash(t.witness)||
    t.witness.details?.circle!==stage||
    t.witness.details?.origin!==
      (kind==='practice'?PRACTICE:kind==='repair'?REPAIR:TEST)||
    used.has(t.witnessHash))
    return false;
   used.add(t.witnessHash);
   if(kind==='practice'){
    if(completed||t.manaSpent!==spec.minuteCost||
     t.earned!==(t.check.success?t.check.progress:0)||
     t.points!==Math.min(6,points+t.earned)||
     t.strainAdded!==(t.check.degree==='severe failure'?3:0))
     return false;
    points=t.points;strain=Math.min(100,strain+t.strainAdded);
   }else if(kind==='repair'){
    if(t.strainBefore!==strain||
     t.strainAfter!==(t.check.success?Math.max(0,strain-2):strain))
     return false;
    strain=t.strainAfter;
   }else{
    if(t.pointsAtAttempt!==6||t.strainAtAttempt>2||
     t.manaSpent!==spec.minuteCost+4||
     t.formed!==t.check.success)
     return false;
    if(t.formed){
     if(completed)return false;
     completed=r;
     const p=Build.arcaneProfile(stage),cap=t.capacity;
     if(!cap||!int(cap.oldMana,t.manaSpent,100000)||
      !int(cap.oldMax,0,100000)||
      cap.newMana!==cap.oldMana-t.manaSpent||
      cap.newMax!==Math.max(cap.oldMax,p.mana)||
      cap.channels!==p.channels||cap.intake!==p.intake||
      cap.prepared!==p.prepared||
      cap.complexity!==p.maxComplexity)
      return false;
    }else if(t.capacity!==null)return false;
   }
   last=t.minute+t.minutes;
  }
  if(z.points!==points||z.strain!==strain||
   !!z.transition!==!!completed||
   (z.transition&&(z.transition.seal!==completed.seal||
    hash(z.transition.source)!==hash(completed.source))))
   return false;
  if(completed){maxFormed=stage;predecessor=completed.seal;}
 }
 if((a?.circles||0)!==maxFormed)return false;
 if(a.circles>=5){
  const p=Build.arcaneProfile(a.circles);
  if(a.channels!==p.channels||a.structuredMana!==p.mana||
   a.maxComplexity!==p.maxComplexity||a.preparedCapacity!==p.prepared||
   a.intake!==p.intake||a.loadTolerance!==p.loadTolerance||
   a.higherGeometry!==entryFor(s,a.circles).source.design||
   s.player.maxMana<entryFor(s,a.circles).transition.source.capacity.newMax)
   return false;
 }
 return true;
}
function prerequisite(s,stage,{care=false}={}){
 if(candidate(s)&&![5,6,7,8,9].includes(stage))throw Error('Later candidate Circle requires its own verified structural integration');
 const spec=required(stage),prior=previous(s,stage);
 const a=s.player.arcane;
 if(a.coreStability<35&&!care)throw Error('Actual unstable Mana Core needs individual repair before advanced work');
 if(!care&&s.table?.combatants?.player&&s.table.combatants.player.status!=='ok')
  throw Error('Incapacitated people cannot safely conduct independent Arcane architecture work');
 worldPlace(s);
 return {spec,prior,a};
}
function map(s,p={}){return candidate(s)?C.atomic(s,t=>mapOriginal(t,p)):mapOriginal(s,p);}
function mapOriginal(s,p={}){
 if(!only(p,['stage','design','channelModel','interference','safety',
   'lawRef','witnessIndex'])||
  !int(p.stage,5,9)||!prose(p.design,30,900)||
  !prose(p.channelModel,25,900)||
  !prose(p.interference,25,900)||!prose(p.safety,25,900))
  throw Error('Higher Circle plan needs its actual stage, physical channel design, interference and failure precautions');
 const {spec,prior,a}=prerequisite(s,p.stage);
 if(entryFor(s,p.stage))throw Error('The prior individual plan cannot be rewritten to erase its history');
 const e=scene(s,p.witnessIndex,MAP,p.stage),d=e.details;
 if(d.kind!==spec.kind||
  !spec.sourceFields.every(f=>prose(d[f],24,900))||
  !prose(d.countertest,24,900)||
  d.existingChannels!==a.channels)
  throw Error('Original local source must demonstrate this distinct Circle mechanism and the existing true channels');
 let lawRef=null,lawHash=null;
 if(p.stage===8){
  const law=originalLaw(s,p.lawRef);
  if(!law||d.lawSeal!==law.seal)
   throw Error('The named local supernatural law must exist as a source-backed true law and have an actual witnessed physical manifestation');
  lawRef={planeId:law.planeId,domain:law.domain};lawHash=hash(law);
 }else if(p.lawRef!==undefined)
  throw Error('A cosmic-law source cannot replace this stage physical evidence');
 const loc=worldPlace(s);
 const source={origin:ORIGIN,stage:p.stage,kind:spec.kind,
  predecessor:prior,minute:s.world.minutes,
  design:p.design.trim(),channelModel:p.channelModel.trim(),
  interference:p.interference.trim(),safety:p.safety.trim(),
  location:s.world.location,biome:loc.biome,
  witness:e,witnessHash:hash(e),lawRef,lawHash,
  ...(p.stage===9?{placeId:loc.id,siteName:loc.name}:{}),
  grantsNoSpell:true};
 if(candidate(s)&&p.stage===6)source.candidateTissue=tissueProof(s,d);
 if(candidate(s)&&p.stage===7)source.candidateAstral=astralProof(s,d,s.world.minutes);
 if(candidate(s)&&p.stage===8)source.candidateLaw=lawProof(s,d,s.world.minutes,s.world.location,lawRef);
 if(candidate(s)&&p.stage===9)source.candidateNetwork=networkProof(s,d,s.world.minutes,s.world.location);
 const initial=candidate(s)?stageInitial(s,candidateReplay(s,fourthRoot(s)),source):null;
 s.table.arcaneArchitecture.higherCircles||={origin:ORIGIN,circles:{}};
 s.table.arcaneArchitecture.higherCircles.circles[p.stage]={
  origin:ORIGIN,source,seal:hash(source),points:0,
  strain:0,attempts:[],repairs:[],tests:[],transition:null,...(initial?{architecture:initial}:{})};
 if(initial)verify(s);
 return {mapped:true,stage:p.stage,circleName:spec.name,
  noAutomaticSpellOrEnvironmentalControl:true};
}
function work(s,p={}){return candidate(s)?C.atomic(s,t=>workOriginal(t,p)):workOriginal(s,p);}
function workOriginal(s,p={}){
 if(!only(p,['stage','witnessIndex','minutes'])||
  !int(p.stage,5,9)||!int(p.minutes??60,15,480))
  throw Error('Actual individual Arcane work needs a witnessed technique, stage and real minutes');
 const {spec,a}=prerequisite(s,p.stage),r=entryFor(s,p.stage);
 if(!r||!verify(s))throw Error('Genuine mapped and unchanged Arcane structural proof is required');
 if(r.points>=6)throw Error('The studied structure is ready for an independent live countertest');
 if(r.strain>=5)throw Error('An actual overloaded Mana structure needs repair before more practice');
 const e=scene(s,p.witnessIndex,PRACTICE,p.stage);
 if(!prose(e.details.measuredResponse,24,900)||
  !prose(e.details.resistance,24,900))
  throw Error('Actual geometry response and independent resistance must be witnessed');
 if(r.attempts.some(t=>t.source.witnessHash===hash(e)))
  throw Error('The witnessed Arcane practice cannot be rolled twice');
 const minutes=p.minutes??60,mode=Law.arcaneHigher(spec,'practice',minutes,s.player.attributes.int,s.player.skills.arcana?.rank||0,a.coreStability),mana=mode.energy,stamina=mode.stamina;
 if(!int(s.player.mana,mana,100000)||
  !int(s.player.stamina,stamina,100000))
  throw Error('The original Core lacks actual available Mana or Stamina for this work');
 const start=s.world.minutes,b=candidate(s)?snapshot(s,r,e,'practice'):null;s.player.mana-=mana;s.player.stamina-=stamina;
 if(s.table?.combatants?.player)s.table.combatants.player.stamina=s.player.stamina;
 const check=C.check(s,{modifier:mode.modifier,dc:mode.dc,label:'Earned Arcane '+spec.name+' physical calibration'});
 const delta=b?Depth.correction(p.stage,r.architecture,e.details,check,Response.profile(s,Depth.aptitude(p.stage,e.details.architectureComponent)).score,require('./meridian-web-capability').response):null;
 const ev=structuredClone(s.log.at(-1)),earned=delta?delta.correction/1000:check.success?check.progress:0,
  strainAdded=check.degree==='severe failure'?3:0;
 if(strainAdded)a.coreStability=Math.max(1,a.coreStability-3);
 r.points=delta?Depth.apply(r.architecture,delta):Math.min(6,r.points+earned);
 r.strain=Math.min(100,r.strain+strainAdded);
 const source={origin:ORIGIN,kind:'practice',stage:p.stage,minute:start,
  minutes,manaSpent:mana,staminaSpent:stamina,
  roll:check.roll,check:structuredClone(check),checkEvent:ev,
  checkEventHash:hash(ev),witness:e,witnessHash:hash(e),
  earned,points:r.points,strainAdded,...(b?{candidateResponse:delta,candidate:finish(s,b,check)}:{})};
 r.attempts.push({origin:ORIGIN,source,seal:hash(source)});
 E.advance(s,minutes);require('./world').finalizeTime(s,start);
 if(!verify(s))throw Error('Source-backed physical Arcane calibration or receipt was altered');
 return {practised:true,stage:p.stage,check,earned,points:r.points,
  required:6,strain:r.strain,manaSpent:mana,
  staminaSpent:stamina,minutes,noFreeSpell:true};
}
function repair(s,p={}){return candidate(s)?C.atomic(s,t=>repairOriginal(t,p)):repairOriginal(s,p);}
function repairOriginal(s,p={}){
 if(!only(p,['stage','witnessIndex','minutes'])||
  !int(p.stage,5,9)||!int(p.minutes??60,15,480))
  throw Error('Actual Arcane interference repair requires time, clinical source and stage');
 const {a}=prerequisite(s,p.stage,{care:true}),r=entryFor(s,p.stage);
 if(!r||!verify(s)||!r.strain)
  throw Error('No actual original Circle strain exists to repair');
 const e=scene(s,p.witnessIndex,REPAIR,p.stage);
 if(!prose(e.details.examinedFailure,24,900)||
  !prose(e.details.restorativeGeometry,24,900))
  throw Error('Observed structural injury and a credible restoration are required');
 if(r.repairs.some(t=>t.source.witnessHash===hash(e)))
  throw Error('This exact original Arcane structural repair has already been resolved');
 const minutes=p.minutes??60,mode=Law.arcaneHigher(SPEC[p.stage],'repair',minutes,s.player.attributes.int,s.player.skills.arcana?.rank||0,a.coreStability),mana=mode.energy,stamina=mode.stamina;
 if(!int(s.player.mana,mana,100000)||!int(s.player.stamina,stamina,100000))
  throw Error('Repair needs genuine Mana and physical effort');
 const start=s.world.minutes,prior=r.strain,b=candidate(s)?snapshot(s,r,e,'repair'):null;
 s.player.mana-=mana;s.player.stamina-=stamina;
 if(s.table?.combatants?.player)s.table.combatants.player.stamina=s.player.stamina;
 const check=C.check(s,{modifier:mode.modifier,dc:mode.dc,label:'Actual physical Arcane '+p.stage+' Circle interference repair'});
 const ev=structuredClone(s.log.at(-1));
 r.strain=check.success?Math.max(0,prior-2):prior;
 if(check.success)a.coreStability=Math.min(100,a.coreStability+1);
 const source={origin:ORIGIN,kind:'repair',stage:p.stage,minute:start,
  minutes,manaSpent:mana,staminaSpent:stamina,
  roll:check.roll,check:structuredClone(check),checkEvent:ev,
  checkEventHash:hash(ev),witness:e,witnessHash:hash(e),
  strainBefore:prior,strainAfter:r.strain,...(b?{candidate:finish(s,b,check)}:{})};
 r.repairs.push({origin:ORIGIN,source,seal:hash(source)});
 E.advance(s,minutes);require('./world').finalizeTime(s,start);
 if(!verify(s))throw Error('Physical source-backed Arcane structural repair cannot be verified');
 return {repaired:check.success,check,strain:r.strain,
  manaSpent:mana,staminaSpent:stamina,minutes};
}
function complete(s,p={}){return candidate(s)?C.atomic(s,t=>completeOriginal(t,p)):completeOriginal(s,p);}
function completeOriginal(s,p={}){
 if(!only(p,['stage','witnessIndex','minutes'])||
  !int(p.stage,5,9)||!int(p.minutes??90,30,480))
  throw Error('High Circle completion requires an independent original witnessed structural test');
 const {spec,a}=prerequisite(s,p.stage),r=entryFor(s,p.stage);
 if(!r||!verify(s)||r.points<6||r.strain>2)
  throw Error('Actually earned advanced Circle work and safe interference control must precede formation');
 const e=scene(s,p.witnessIndex,TEST,p.stage);
 if(!prose(e.details.independentCountertest,24,900)||
  !prose(e.details.limitObserved,24,900))
  throw Error('A new independent live test of the actual original Circle and its physical limit is missing');
 if(r.tests.some(t=>t.source.witnessHash===hash(e)))
  throw Error('One structural breakthrough witness may not receive a second roll');
 const minutes=p.minutes??90,mode=Law.arcaneHigher(spec,'form',minutes,s.player.attributes.int,s.player.skills.arcana?.rank||0,a.coreStability),mana=mode.energy,stamina=mode.stamina;
 if(!int(s.player.mana,mana,100000)||
  !int(s.player.stamina,stamina,100000))
  throw Error('Real existing Mana and Stamina must fund a structural breakthrough');
 const start=s.world.minutes,oldMana=s.player.mana,oldMax=s.player.maxMana,b=candidate(s)?snapshot(s,r,e,'form'):null;
 s.player.mana-=mana;s.player.stamina-=stamina;
 if(s.table?.combatants?.player)s.table.combatants.player.stamina=s.player.stamina;
 const check=C.check(s,{modifier:mode.modifier,dc:mode.dc,label:'Arcane '+spec.name+' independent physical integration'});
 const ev=structuredClone(s.log.at(-1));let cap=null;
 if(check.success){
  const next=Build.arcaneProfile(p.stage);
  a.circles=p.stage;a.channels=next.channels;
  a.structuredMana=next.mana;a.intake=next.intake;
  a.maxComplexity=next.maxComplexity;
  a.preparedCapacity=next.prepared;a.loadTolerance=next.loadTolerance;
  a.higherGeometry=r.source.design;
  const H=require('./arcane-hollow-crown'),hollow=H.playerAnatomy(s);
  s.player.maxMana=hollow?H.formedCapacity(hollow,p.stage):Math.max(oldMax,next.mana);
  cap={oldMana,newMana:s.player.mana,oldMax,newMax:s.player.maxMana,
   channels:next.channels,intake:next.intake,prepared:next.prepared,
   complexity:next.maxComplexity};
 }
 const source={origin:ORIGIN,kind:'test',stage:p.stage,
  minute:start,minutes,manaSpent:mana,staminaSpent:stamina,
  witness:e,witnessHash:hash(e),roll:check.roll,
  check:structuredClone(check),checkEvent:ev,checkEventHash:hash(ev),
  formed:check.success,pointsAtAttempt:r.points,strainAtAttempt:r.strain,
  capacity:cap,...(b?{candidate:finish(s,b,check)}:{})};
 const receipt={origin:ORIGIN,source,seal:hash(source)};
 r.tests.push(receipt);if(check.success)r.transition=receipt;
 E.advance(s,minutes);require('./world').finalizeTime(s,start);
 if(!verify(s))throw Error('Advanced Arcane Circle evidence or original Mana capacity failed verification');
 return {attempted:true,formed:check.success,stage:a.circles,
  check,manaSpent:mana,staminaSpent:stamina,minutes,
  capacity:cap,noAutomaticSpellOrOverriddenWorldLaw:true};
}
function status(s){
 const current=s.player?.arcane?.circles||0;
 if(current<4)return {circles:current,ready:false,
  note:'Genuinely source-earned Fourth Circle geometry must precede advanced designs'};
 if(!verify(s))throw Error('Saved higher-circle original geometry or structural receipts failed verification');
 const l=s.table?.arcaneArchitecture?.higherCircles;
 return {circles:current,next:current<9?current+1:null,
  stages:Object.values(l?.circles||{}).map(r=>({
   circle:r.source.stage,name:SPEC[r.source.stage].name,
   structuralProgress:r.points,needed:6,strain:r.strain,
   formed:!!r.transition,individualBasis:r.source.kind,...(candidate(s)?{architecture:r.architecture}: {})})),
  abilityBoundary:'Higher Circles extend real architecture only; each spell, spiritual influence and environmental effect requires a distinct learned source'};
}
module.exports={ORIGIN,MAP,PRACTICE,TEST,REPAIR,SPEC,
 map,work,repair,complete,status,verify,originalLaw,candidateReplay,structuralScopeProof,astralProof,lawProof,networkProof};
