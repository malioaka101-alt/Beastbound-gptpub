'use strict';
// Multi-axis current capabilities and independent, GM-sealed potential. Master §§17–19, 29.
// No universal class/rank, no automatic magical unlock and no dice consumed during creation.
const crypto=require('node:crypto');
const Core=require('./core');
const Engine=require('../engine');
const World=require('./world');
const Potential=require('./potential-mechanics');
const FACETS=Object.freeze({
 physical:{strength:'str',speed:'dex',agility:'dex',endurance:'con',durability:'con',reflexes:'dex',coordination:'dex',recovery:'con'},
 energetic:{capacity:'con',purity:'wis',pressureTolerance:'con',circulation:'wis',control:'wis',recovery:'con',conversionEfficiency:'int',energyPerception:'wis'},
 mental:{intelligence:'int',concentration:'wis',learningSpeed:'int',creativity:'int',tacticalReasoning:'wis',memory:'int'},
 spiritual:{willpower:'wis',soulStability:'wis',resonanceSensitivity:'wis',identityIntegrity:'cha',spiritualResistance:'con'}
});
const POTENTIAL=Object.freeze({
 meridianBreadth:'meridian',gateStability:'meridian',manaCoreArchitecture:'arcana',soulDepth:'research',soulResilience:'medicine',
 physicalAdaptation:'survival',evolutionaryPlasticity:'research',elementalAffinity:'arcana',bloodlineExpression:'medicine',
 lineageCompatibility:'beastcraft',traitIntegration:'medicine',synchronisation:'beastcraft',comprehension:'research',techniqueCreativity:'research'
});
const SCORE_MIN=1,SCORE_MAX=20;
const cap=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
function hashN(s,label){const seed=(s.campaign?.startSeed??s.seed)>>>0;const tag=String(s.player.name||'Unknown');const d=crypto.createHash('sha256').update(`bb-capability-v1|${seed}|${tag}|${label}`).digest();return d.readUInt32BE(0);}
// Fresh v2 candidate player origin: campaign identity, not display name or
// family status. Same world seed as independently created people.
function candidateIdentity(s){
 const c=s?.campaign,w=s?.table?.realm;
 if(s?.mechanicsVersion!==2||w?.mechanicsVersion!==2||
  !c||typeof c.slug!=='string'||!/^[a-z0-9][a-z0-9_-]{4,79}$/.test(c.slug)||
  !Number.isSafeInteger(c.startSeed)||c.startSeed<1||c.startSeed>0xffffffff||
  c.startSeed!==s.seed)
  throw Error('A genuine fresh candidate player founding identity is required');
 const catalogueVersion=c.constitutionCatalogueVersion??1;
 if(!require('./congenital-origins').supportsCatalogue(catalogueVersion)||catalogueVersion!==(w.constitutionCatalogueVersion??1))
  throw Error('Original congenital catalogue differs from candidate founding world');
 const originHash=crypto.createHash('sha256').update(JSON.stringify([
  'beastbound:player-founding:v2',c.slug,String(c.startSeed),...(catalogueVersion>=2?['constitution-catalogue-'+catalogueVersion]:[])])).digest('hex');
 return {seed:w.worldSeed,actorId:'player:'+c.slug,originHash};
}
function make(s){
 if(!s||!s.player||!s.player.attributes)throw Error('Player and original six attributes required');
 const domains={};
 for(const [name,fields] of Object.entries(FACETS)){
  domains[name]={};
  for(const [facet,base] of Object.entries(fields)){
   const v=s.player.attributes[base];Core.int(v,'Base '+base,SCORE_MIN,SCORE_MAX);
   domains[name][facet]={current:cap(v+(hashN(s,'facet:'+name+':'+facet)%5)-2,SCORE_MIN,SCORE_MAX),trained:0};
  }
 }
 const potential={};
 if(s.mechanicsVersion===2){
  const identity=candidateIdentity(s),grouped=require('./grouped-potential').founder(identity);
  const catalogueVersion=s.campaign.constitutionCatalogueVersion??1,
   congenitalOrigin=require('./congenital-origins').founder(identity,grouped,catalogueVersion);
  const congenitalPhenotype=require('./congenital-phenotype').founder(identity,grouped,congenitalOrigin,catalogueVersion);
  for(const key of Object.keys(POTENTIAL))potential[key]={latent:grouped.potential[key],assessments:[]};
  const physicalBaseline=require('./individual-physical-baseline').record(identity,grouped,s.player.attributes,s.player.livedYears?.seal);
  return {version:2,source:'Grouped innate founder potential; not an ability unlock',domains,potential,assessmentsMade:0,grouped,congenitalOrigin,congenitalPhenotype,physicalBaseline};
 }
 for(const key of Object.keys(POTENTIAL))potential[key]={latent:1+(hashN(s,'potential:'+key)%9),assessments:[]};
 return {version:1,source:'Independent seeded character-creation profile; not an ability unlock',domains,potential,assessmentsMade:0};
}
function ensure(s){if(!s.player.capabilityProfile)s.player.capabilityProfile=make(s);validate(s.player.capabilityProfile,s);return s.player.capabilityProfile;}
function validate(x,s){
 const version=s?.mechanicsVersion===2?2:1;
 if(!x||x.version!==version)throw Error('Unsupported character capability profile; no automatic migration');
 if(version===2&&!require('./grouped-potential').verifyFounder(x.grouped,candidateIdentity(s)))
  throw Error('Original grouped player potential source is not verified');
 if(version===2&&!require('./congenital-origins').verifyFounder(x.congenitalOrigin,candidateIdentity(s),x.grouped,s.campaign.constitutionCatalogueVersion??1))
  throw Error('Original congenital player origin is not verified');
 if(version===2&&JSON.stringify(x.congenitalPhenotype)!==JSON.stringify(
  require('./congenital-phenotype').founder(candidateIdentity(s),x.grouped,x.congenitalOrigin,s.campaign.constitutionCatalogueVersion??1)))
  throw Error('Original congenital player phenotype is not verified');
 if(version===2)require('./individual-physical-baseline').player(s,candidateIdentity(s),x.grouped,x.physicalBaseline);
 for(const [domain,fields] of Object.entries(FACETS))for(const name of Object.keys(fields)){
  const v=x.domains?.[domain]?.[name];if(!v)throw Error('Missing '+domain+'/'+name);
  Core.int(v.current,domain+' '+name,1,20);Core.int(v.trained,domain+' '+name+' trained',0,20);
 }
 for(const k of Object.keys(POTENTIAL)){
  const p=x.potential?.[k];if(!p||!Array.isArray(p.assessments)||p.assessments.length>20)throw Error('Missing/invalid potential '+k);
  Core.int(p.latent,k+' sealed potential',1,9);
  if(version===2&&p.latent!==x.grouped.potential[k])throw Error('Grouped potential value differs from original source');
 }
 return true;
}
function publicStatus(s){
 const x=s.player.capabilityProfile||make(s);validate(x,s);const domains={};
 for(const [domain,fields] of Object.entries(x.domains))domains[domain]=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.current]));
 // The owner may inspect their own seeded potential. Other people's
 // potentials remain unknown until earned assessment or consent.
 const potential=Object.fromEntries(Object.entries(x.potential).map(([key,v])=>[key,{
  score:v.latent,maximum:9,rating:Potential.BANDS[v.latent-1],
  trainingModifier:Potential.bonus(v.latent),
  state:v.assessments.length?'provisionally assessed':'unassessed',
  ...(v.assessments.length?{
   latest:v.assessments.at(-1).reading,
   confidence:v.assessments.at(-1).confidence,
   source:v.assessments.at(-1).source
  }:{}),
  assessment:v.assessments.length?{
   state:'provisionally assessed',latest:v.assessments.at(-1).reading,
   confidence:v.assessments.at(-1).confidence,source:v.assessments.at(-1).source
  }:{state:'not formally assessed'},neverLimitsStage:true
 }]));
 return {attributes:{...s.player.attributes},domains,potential,
  source:'Personal owner-only potential profile; unknown people require independent evidence',
  potentialCapsStages:false};
}
const BANDS=['limited','limited','developing','developing','promising','promising','strong','exceptional','exceptional'];
function assess(s,{dimension,source,facility,minutes=120}={}){
 if(!Object.hasOwn(POTENTIAL,dimension))throw Error('Unknown potential dimension');
 if(typeof source!=='string'||source.trim().length<18)throw Error('A named examination/source is required');
 if(typeof facility!=='string'||facility.trim().length<5)throw Error('Named facility required');
 Core.int(minutes,'Exam minutes',60,480);
 // An academy assessment needs a currently accessible academy or actual clinic;
 // remote requests cannot claim to have performed a medical or magical exam.
 if(!['academy','crossing'].includes(s.world.location))throw Error('No established qualified assessment site in the current scene');
 const x=ensure(s),p=x.potential[dimension];
 if(p.assessments.some(a=>a.source===source.trim()))throw Error('This recorded examination was already used for this dimension');
 if(s.player.coins<1)throw Error('One Talon examination fee is required');
 const rank=s.player.skills?.[POTENTIAL[dimension]]?.rank||0;
 const attribute=['meridianBreadth','gateStability','soulDepth','soulResilience','synchronisation'].includes(dimension)?'wis':'int';
 const mod=Math.floor((s.player.attributes[attribute]-10)/2)+2*rank;
 s.player.coins-=1;
 const check=Core.check(s,{modifier:mod,dc:15,label:`${dimension} examination at ${facility}`,risky:false});
 Engine.advance(s,minutes);World.finalizeTime(s,s.world.minutes-minutes);
 let reading='inconclusive',confidence='none';
 if(check.success){reading=BANDS[p.latent-1];confidence=check.degree==='exceptional'?'high':check.degree==='strong'?'moderate':'provisional';}
 const entry={source:source.trim().slice(0,120),facility:facility.trim().slice(0,80),day:Engine.day(s),reading,confidence};
 p.assessments.push(entry);x.assessmentsMade++;
 return {dimension,reading,confidence,source:entry.source,minutes,feeTalons:1,check,notAUniversalRank:true};
}
// Private source-only view for candidate mechanics. Never use publicStatus
// to expose hidden congenital traits or infer remembered knowledge.
function candidatePhenotype(s){
 if(s?.mechanicsVersion!==2||!s.player?.capabilityProfile)
  throw Error('Original isolated candidate player profile required');
 const x=s.player.capabilityProfile;validate(x,s);return x.congenitalPhenotype;
}
module.exports={FACETS,POTENTIAL,make,ensure,validate,publicStatus,assess,candidatePhenotype};