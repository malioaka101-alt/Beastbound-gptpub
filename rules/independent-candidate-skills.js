'use strict';
const Crypto=require('node:crypto'),E=require('../engine');
const groups=Object.freeze({arcane:'arcana',rift:'arcana',meridian:'cultivation',soul:'cultivation',body:'survival'});
const names=Object.freeze(['arcana','cultivation','survival']);
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const zero=()=>({rank:0,xp:0});
function timeline(p){
 const rows=[],decisions=[];
 function add(list,skill,ownerKind){
  for(const row of list||[]){let kind=ownerKind;
   const q=row?.source;
   // Existing cross-circulation uses the original Mana journal and a
   // reciprocal Qi debit. Its check is not skill practice. Count one
   // actual interval here, never the reciprocal Qi receipt a second time.
   if(q?.origin==='source-owned-independent-arcane-external-mana-debit-v1'&&['qi-mana-coherence','qi-mana-ward-calibration'].includes(q.purpose)){
    const start=q.minute,end=q.endMinute,calibration=q.purpose==='qi-mana-ward-calibration';
    if(skill!=='arcana'||!['circle2','matrix3','higher-architecture'].includes(ownerKind)||
     row.seal!==hash(q)||q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||
     !Number.isSafeInteger(start)||start<0||!Number.isSafeInteger(end)||end!==start+q.actualMinutes||
     q.day!==Math.floor(start/1440)||typeof q.accepted!=='boolean'||
     q.actualMinutes!==(q.accepted?(calibration?10:30):5)||q.skillBefore!==undefined||q.skillAfter!==undefined)
     throw Error('Invalid original cross-circulation decision interval');
    decisions.push({kind:calibration?'cross-calibration':'cross-coherence',start,end,day:q.day,seal:row.seal});
    continue;
   }
   if(q?.origin==='source-earned-independent-original-basic-arcane-study-v1'){
    const start=q.startMinute,end=q.endMinute;
    if(skill!=='arcana'||!['early-technique','circle2','matrix3','higher-architecture'].includes(ownerKind)||q.capabilityProtocol!==1||
     row.seal!==hash(q)||q.actorId!==p.actorId||q.individualOriginHash!==p.originHash||
     !Number.isSafeInteger(start)||start<0||q.day!==Math.floor(start/1440)||q.actualMinutes!==120||end!==start+120||
     (ownerKind==='early-technique'&&(q.owner!=='early'||q.stage!==1||q.completedMinute!==end))||
     !['arcane_spark','arcane_ward'].includes(q.techniqueId)||typeof q.check?.success!=='boolean'||q.learned!==q.check.success||
     !q.skillBefore||!q.skillAfter)throw Error('Invalid original candidate technique study');
    decisions.push({kind:'technique-study',start,end,day:q.day,seal:row.seal});
    rows.push({skill,start,end,day:q.day,pp:q.check.success?2:1,seal:row.seal});continue;
   }
   // Zero-minute combat expenditures are verified by the actual Mana
   // owner; never reinterpret them as training or a second practice day.
   if(q?.origin==='source-owned-independent-arcane-external-mana-debit-v1'&&['arcane-spark-combat','arcane-ward-combat'].includes(q.purpose)){
    if(skill!=='arcana'||!['early-technique','circle2','matrix3','higher-architecture'].includes(ownerKind)||row.seal!==hash(q)||
     q.actorId!==p.actorId||q.identityOriginHash!==p.originHash||!Number.isSafeInteger(q.minute)||q.minute<0||
     q.endMinute!==q.minute||q.skillBefore!==undefined||q.skillAfter!==undefined||
     (ownerKind==='early-technique'&&(q.owner!=='early'||q.stage!==1||q.completedMinute!==q.minute)))throw Error('Invalid original candidate spell expenditure');
    continue;
   }
   if(q?.origin==='candidate-independent-arcane-structural-control-v1')kind='higher-architecture';
   if(q?.origin==='source-earned-independent-soul-ethical-application-v1')kind=q.kind==='perception'?'soul-perception':'soul-application';
   if(q?.origin==='candidate-independent-retained-early-soul-perception-v1')kind='soul-perception';
   if(kind==='living-physique'&&q?.kind==='sustain'&&q.upkeepProtocol===1)kind='body-upkeep';
   if(!q)throw Error('Missing candidate skill source');
   const proof=kind==='field'?q.candidateSurvivalSkillBefore!==undefined:kind==='anchor'?q.candidate!==undefined:q.skillBefore!==undefined;
   // Declined rites, non-PP readings and Gate work still consume a
   // discipline decision. An actor cannot hide a second same-day choice
   // merely by removing its skill fields.
   const witnessed=['soul-perception','body-upkeep','rift-anchor-application','local-rift','higher-architecture','nerve4','living-physique','rift-pocket-transfer','realm-walk','rift-domain','soul-application','body-expression'].includes(kind),start=witnessed?q.minute:q.startMinute;
   const end=start+(kind==='field'?q.scoutMinutes:q.actualMinutes);
   if(row.seal!==hash(q)||q.actorId!==p.actorId||(witnessed?q.identityOriginHash:q.individualOriginHash)!==p.originHash||
    !Number.isSafeInteger(q.day)||!Number.isSafeInteger(start)||start<0||
    q.day!==Math.floor(start/1440)||!Number.isSafeInteger(end)||end<=start||
    witnessed&&(kind==='soul-perception'||kind==='body-upkeep'?proof||!Number.isInteger(q.candidateSkillRank):kind==='rift-anchor-application'? !['orient','sense'].includes(q.kind)||proof||!Number.isInteger(q.candidateSkillRank):kind==='rift-pocket-transfer'?q.kind!=='pocket-transfer'||q.actualMinutes!==5||proof:!Number.isInteger(q.candidateSkillRank)||(kind==='rift-domain'?q.kind!=='domain':kind==='realm-walk'?!['prepare','enter','return'].includes(q.kind):kind==='local-rift'?!['fold','weave','pocket','adaptation'].includes(q.kind):!(kind==='soul-application'?['healing','imprint','revoke','pulse']:kind==='body-expression'?['assume','release']:kind==='living-physique'?['map','work','care','form','repeat','tissue-map','tissue-work','tissue-care','sustain']:['map','extend','practice','repair','form',...(kind==='higher-architecture'?['control']:[])]).includes(q.kind)))||
    kind!=='field'&&typeof q.accepted!=='boolean')
    throw Error('Invalid candidate discipline decision receipt');
   const privateDaily=q.offscreenOpportunity!==undefined&&['rift-anchor-application','soul-perception','meridian-circulation'].includes(kind);
   decisions.push({kind:privateDaily?'private-retained-discipline':kind==='body-expression'&&q.kind==='release'?'body-release':kind==='soul-application'&&q.kind==='revoke'?'soul-revoke':kind,start,end,day:q.day,seal:row.seal});
   if(!proof)continue;
   if(typeof q.check?.success!=='boolean'||kind!=='field'&&q.accepted!==true||
     ['gate','sense'].includes(kind))throw Error('Invalid candidate practice receipt');
   rows.push({skill,start,end,day:q.day,pp:q.check.success?2:1,seal:row.seal});
  }
 }
 for(const [system,r] of Object.entries(p.originalEarlyDisciplinePreparation||{})){
  if(!groups[system])throw Error('Unsupported candidate skill owner');
  add(r.sessions,groups[system],'early');
 }
 add(p.originalEarlyDisciplinePreparation?.soul?.soulRests?.filter(x=>x.source.origin==='candidate-independent-retained-early-soul-perception-v1'),'cultivation','soul-perception');
 add(p.originalEarlyDisciplinePreparation?.arcane?.manaRests?.filter(x=>x.source.origin==='candidate-independent-arcane-structural-control-v1'),'arcana','higher-architecture');
 add(p.originalEarlyDisciplinePreparation?.arcane?.manaRests?.filter(x=>x.source.origin==='source-earned-independent-original-basic-arcane-study-v1'||x.source.origin==='source-owned-independent-arcane-external-mana-debit-v1'),'arcana','early-technique');
 add(p.meridianTraining?.sessions,'cultivation','foundation');
 add(p.originalMeridianLadder?.awakening?.sessions,'cultivation','awakening');
 add(p.originalMeridianGates?.sessions,'cultivation','gate');
 add(p.originalMeridianSea?.attempts,'cultivation','sea');
 add(p.originalMeridianWeb?.sessions,'cultivation','web');
 add(p.originalMeridianAdvanced?.sessions,'cultivation','advanced-meridian');
 for(const key of ['originalMeridianGates','originalMeridianSea','originalMeridianWeb','originalMeridianAdvanced'])add(p[key]?.rests?.filter(x=>x.source.origin==='candidate-independent-meridian-scoped-circulation-v1'),'cultivation','meridian-circulation');
 add(p.originalArcaneCircleTwo?.sessions?.filter(x=>x.source?.origin!=='candidate-independent-later-verified-night-v1'&&!(x.source?.origin==='source-owned-independent-arcane-external-mana-debit-v1'&&x.source.purpose==='rift-boundary-domain')),'arcana','circle2');
 add(p.originalSoulThreadTwo?.sessions?.filter(x=>x.source?.origin!=='candidate-independent-later-verified-night-v1'&&!(x.source?.origin==='source-owned-independent-arcane-external-mana-debit-v1'&&x.source.purpose==='rift-boundary-domain')),'cultivation','thread2');
 add(p.originalArcaneMatrix?.sessions?.filter(x=>x.source?.origin!=='candidate-independent-later-verified-night-v1'&&!(x.source?.origin==='source-owned-independent-arcane-external-mana-debit-v1'&&x.source.purpose==='rift-boundary-domain')),'arcana','matrix3');
 add(p.originalSoulLatticeThree?.sessions?.filter(x=>x.source?.origin!=='candidate-independent-later-verified-night-v1'&&!(x.source?.origin==='source-owned-independent-arcane-external-mana-debit-v1'&&x.source.purpose==='rift-boundary-domain')),'cultivation','lattice3');
 for(const [system,key] of [['arcane','originalArcaneHigherArchitecture'],['soul','originalSoulHigherArchitecture']])add(p[key]?.sessions?.filter(x=>x.source?.origin!=='candidate-independent-later-verified-night-v1'&&!(x.source?.origin==='source-owned-independent-arcane-external-mana-debit-v1'&&x.source.purpose==='rift-boundary-domain')),groups[system],'higher-architecture');
 add(p.originalBodyCycleTwo?.sessions,'survival','cycle2');
 add(p.originalBodyOrganCycleThree?.sessions,'survival','cycle3');
 add(p.originalBodyNerveSenseFour?.sessions,'survival','nerve4');
 add(p.originalBodyLivingPhysiques?.sessions,'survival','living-physique');
 add(p.originalBodyLivingPhysiques?.expressions,'survival','body-expression');
 add(p.originalRiftMeasuredSense?.attempts,'arcana','sense');
 add(p.originalRiftMeasuredSense?.applications,'arcana','rift-anchor-application');
 add(p.originalRiftExteriorAnchor?.attempts,'arcana','anchor');
 add(p.originalRiftExteriorAnchor?.applications,'arcana','rift-anchor-application');
 add(p.originalRiftLocalSpatial?.sessions,'arcana','local-rift');
 add(p.originalRiftLocalSpatial?.transfers,'arcana','rift-pocket-transfer');
 add(p.originalRiftRealmJourney?.rows,'arcana','realm-walk');
 add(p.originalRiftBoundaryDomains?.rows,'arcana','rift-domain');
 add(p.originalRiftglassFieldRest?.attempts,'survival','field');
 add(p.candidateBoundedForceTasks,'survival','bounded-force');
 // One original discipline decision per actor per day, even if declined
 // or no PP awarded. Mundane refuge surveys are separate physical work:
 // they may coexist on the same day only at genuinely separate times.
 decisions.sort((a,b)=>a.start-b.start);
 const occupied=new Set(),disciplineDays=new Set();let lastDecisionEnd=-1;
 for(const d of decisions){
  if(occupied.has(d.seal)||d.start<lastDecisionEnd||
   !['field','soul-perception','body-upkeep','rift-anchor-application','local-rift','rift-pocket-transfer','realm-walk','meridian-circulation','body-release','soul-revoke','cross-calibration'].includes(d.kind)&&disciplineDays.has(d.day))
   throw Error('Duplicate or overlapping independent discipline decision');
  occupied.add(d.seal);lastDecisionEnd=d.end;
  if(!['field','soul-perception','body-upkeep','rift-anchor-application','local-rift','rift-pocket-transfer','realm-walk','meridian-circulation','body-release','soul-revoke','cross-calibration'].includes(d.kind))disciplineDays.add(d.day);
 }
 rows.sort((a,b)=>a.start-b.start);
 const streams=Object.fromEntries(names.map(k=>[k,[]])),state=Object.fromEntries(names.map(k=>[k,zero()]));
 const seen=new Set();let lastEnd=-1;
 for(const q of rows){
  if(seen.has(q.seal)||q.start<lastEnd)throw Error('Duplicate or overlapping independent practice');
  seen.add(q.seal);lastEnd=q.end;
  E.applySkillPractice(state[q.skill],q.pp,Math.floor(q.day/6));
  streams[q.skill].push({end:q.end,value:structuredClone(state[q.skill])});
 }
 return {usedDisciplineDay(day){return Number.isSafeInteger(day)&&disciplineDays.has(day);},before(skill,minute){
  if(!names.includes(skill))throw Error('Unknown candidate shared skill');
  const stream=streams[skill];let lo=0,hi=stream.length;
  while(lo<hi){const m=(lo+hi)>>1;if(stream[m].end<=minute)lo=m+1;else hi=m;}
  return structuredClone(lo?stream[lo-1].value:zero());
 },available(start,end){return Number.isSafeInteger(start)&&Number.isSafeInteger(end)&&end>start&&!decisions.some(d=>d.start<end&&d.end>start);},read:()=>structuredClone(state)};
}
function at(p,system,minute){return timeline(p).before(groups[system]||system,minute);}
// The chronological collector is arithmetic, not proof of a successful
// original action. At a new cross-owner action or private capability read,
// replay the actual owners. These verifiers use timeline(), never this
// aggregate function, so there is no recursive cross-owner validation.
function verifySources(s,p){
 if(s?.mechanicsVersion!==2||!p)return false;
 try{
  timeline(p);
  if(p.originalArcaneFieldOpportunities&&!require('./independent-arcane-field-opportunities').verify(s,p))return false;
  if(p.originalArcaneTissueOpportunities&&!require('./independent-arcane-tissue-opportunities').verify(s,p))return false;
  if(p.originalArcaneAstralOpportunities&&!require('./independent-arcane-astral-opportunities').verify(s,p))return false;
  if(p.originalArcaneLawOpportunities&&!require('./independent-arcane-law-opportunities').verify(s,p))return false;
  if(p.originalArcaneNetworkOpportunities&&!require('./independent-arcane-network-opportunities').verify(s,p))return false;
  if((p.originalMeridianLadder||p.originalMeridianGates)&&!p.meridianTraining)return false;
  if(p.originalMeridianGates&&!p.originalMeridianLadder)return false;
  if(p.originalMeridianSea&&!p.originalMeridianGates)return false;
  if(p.originalMeridianWeb&&!p.originalMeridianSea)return false;
  if(p.originalMeridianAdvanced&&!p.originalMeridianWeb)return false;
  if(!require('./disciplines').verifyNpcMeridian(s,p)||
   !require('./independent-original-discipline-preparation').verify(s,p)||
   !require('./independent-original-arcane-circle-two').verify(s,p)||
   !require('./independent-original-soul-thread-two').verify(s,p)||
   !require('./independent-original-arcane-matrix-three').verify(s,p)||
   !require('./independent-original-soul-lattice-three').verify(s,p)||
   !require('./independent-original-higher-architectures').verify(s,p,'arcane')||
   !require('./independent-original-higher-architectures').verify(s,p,'soul')||
   !require('./independent-original-body-cycle-two').verify(s,p)||
   !require('./independent-original-body-organ-cycle-three').verify(s,p)||
   !require('./independent-original-body-nerve-sense-four').verify(s,p)||
   !require('./independent-original-body-living-physiques').verify(s,p)||
   !(p.originalRiftExteriorAnchor?require('./independent-original-rift-exterior-anchor-two').verify(s,p):require('./independent-original-rift-sense-observation').verify(s,p))||
   !require('./independent-original-rift-anchor-applications').verify(s,p)||
   !require('./independent-riftglass-field-refuge').verify(s,p)||
   !require('./independent-original-rift-local-spatial').verify(s,p)||
   !require('./independent-original-rift-realm-walking').verify(s,p)||
   !require('./independent-original-rift-boundary-domain').verify(s,p))return false;
  if(p.birthSource?.constitutionCatalogueVersion===9&&!require('./arcane-hollow-crown').verifyNpcDeliveries(s,p))return false;
  return true;
 }catch{return false;}
}
function assertCrossOwnerSources(s,p,next){
 if(s.mechanicsVersion!==2)return;
 // Every individual owner already replays its own journal. Only add this
 // boundary when another system/owner may lend historical competence.
 const previous=new Set(Object.keys(p.originalEarlyDisciplinePreparation||{}));
 if(p.meridianTraining||p.originalMeridianLadder||p.originalMeridianGates)previous.add('meridian');
 if(p.originalBodyCycleTwo)previous.add('body');
 if(p.originalRiftMeasuredSense||p.originalRiftExteriorAnchor)previous.add('rift');
 if(p.originalRiftglassFieldRest)previous.add('field');
 // Rest in a recorded residence is not itself a skill-bearing action.
 if([...previous].some(k=>k!==next)&&!verifySources(s,p))
  throw Error('Unverified independent cross-owner cultivation history');
}
module.exports=Object.freeze({groups,timeline,at,verifySources,assertCrossOwnerSources});
