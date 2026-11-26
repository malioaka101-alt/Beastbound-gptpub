'use strict';
// P7 candidate, private witnessed natal source within the original people
// ledger. No automatic romance, household -> pregnancy, selected child
// genotype, new clock, public rule or live migration. First supported scope:
// two original adult human founders; a recorded, mutually chosen conception
// and later witnessed supported full-term birth. No inferred founder biology.
const Crypto=require('node:crypto'),People=require('./emergent-people'),
 G=require('../rules/grouped-potential'),O=require('../rules/congenital-origins'),
 P=require('../rules/congenital-phenotype'),Atlas=require('./atlas'),E=require('../engine');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 clone=x=>structuredClone(x),DAY=1440,
 CONCEPTION='witnessed-human-gestation-start-v2',BIRTH='witnessed-human-natal-event-v2',
 LOSS='witnessed-human-gestation-ended-v2',MIN_DAYS=270,
 CARE='witnessed-human-child-care-v2',DEVELOPMENT='witnessed-human-child-development-v2',
 PROVISION='witnessed-child-food-provision-opportunity-v2';
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),
 text=x=>typeof x==='string'&&x.trim().length>=20&&x.length<=900,
 exact=(x,fields)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join('|')===fields.slice().sort().join('|'),
 actorId=x=>typeof x==='string'&&/^emergent:person_[1-9][0-9]*$/.test(x),
 minute=x=>Number.isSafeInteger(x)&&x>=0&&x<=1000000000;
function realm(s){
 const w=s?.table?.realm;
 if(s?.mechanicsVersion!==2||w?.mechanicsVersion!==2||!O.supportsCatalogue(w.constitutionCatalogueVersion,2)||
  s.campaign?.constitutionCatalogueVersion!==w.constitutionCatalogueVersion||!w.emergentPeople||
  !minute(s.world?.minutes))throw Error('Original isolated candidate people and clock required');
 return w;
}
function person(w,id){
 const p=actorId(id)?w.emergentPeople.people[id.slice(9)]:null;
 if(!p||p.actorId!==id||p.origin!==People.ORIGIN||!People.verify(w,p)||
  p.ageBand!=='adult, exact birthday not established'||
  p.birthSource.mechanicalFoundationVersion!==2)
  throw Error('Actual original adult human founder required; household membership is not biology');
 const f=p.mechanicalFoundation,idn={seed:w.worldSeed,actorId:id,originHash:p.originHash},
  version=p.birthSource.constitutionCatalogueVersion;
 if(!O.verifyFounder(f.congenitalOrigin,idn,f.grouped,version))
  throw Error('Original parental grouped/genetic foundation required');
 return {p,grouped:f.grouped,genotype:f.congenitalOrigin};
}
function site(location){
 return typeof location==='string'&&!!E.LOCATIONS[location]&&!!Atlas.LOCATION_REGION[location];
}
function stamp(e,at,location){
 return e?.type==='story'&&e.day===E.day({world:{minutes:at}})&&
  e.time===E.clock({world:{minutes:at}})&&e.details?.location===location&&site(location);
}
function witness(s,index,origin){
 if(!Number.isSafeInteger(index)||index<0||index>=s.log?.length)throw Error('Actual current GM story witness required');
 const e=s.log[index],at=s.world.minutes,location=s.world.location;
 if(!stamp(e,at,location)||e.details.origin!==origin||e.details.minute!==at)
  throw Error('Fresh original local natal witness required');
 return clone(e);
}
// Scope deliberately restricted to original local shift evidence. Travel,
// private unrecorded presence and medical emergencies need their own source
// integration, never an invented attendance or forced relocation.
function historicalShift(sh,person,at,location){
 const day=Math.floor(at/DAY);
 if(!sh||sh.source!==People.SHIFT||sh.actorId!==person.actorId||sh.npcId!==person.actorId||
  sh.personId!==person.id||sh.originHash!==person.originHash||sh.location!==location||
  !Number.isSafeInteger(sh.fromDay)||!Number.isSafeInteger(sh.throughDay)||
  sh.fromDay>day||sh.throughDay<day||sh.scheduledAtDay!==sh.fromDay||
  sh.throughDay!==sh.fromDay+5)return false;
 const {hash:seal,...body}=sh;return seal===hash(body);
}
function currentShift(w,p,at,location){
 const sh=People.presence(w,p.actorId,location,Math.floor(at/DAY),at%DAY);
 if(!historicalShift(sh,p,at,location))throw Error('Original actual local parent presence required');
 return clone(sh);
}
function conceptionDetails(d){
 return exact(d,['origin','minute','location','parentIds','gestationalParentId','decisions','actualHumanBiologicalCompatibility','actualConceptionEvidence'])&&
 d.origin===CONCEPTION&&minute(d.minute)&&site(d.location)&&
 Array.isArray(d.parentIds)&&d.parentIds.length===2&&d.parentIds.every(actorId)&&
 d.parentIds[0]<d.parentIds[1]&&d.parentIds.includes(d.gestationalParentId)&&
 d.actualHumanBiologicalCompatibility===true&&text(d.actualConceptionEvidence)&&
 Array.isArray(d.decisions)&&d.decisions.length===2&&d.decisions.every((v,i)=>
  exact(v,['actorId','voluntary','ownDecisionEvidence'])&&v.actorId===d.parentIds[i]&&
  v.voluntary===true&&text(v.ownDecisionEvidence));
}
function birthDetails(d){
 return exact(d,['origin','minute','location','gestationSeal','actualLiveBirthEvidence','actualNeonatalSupportEvidence'])&&
 d.origin===BIRTH&&minute(d.minute)&&site(d.location)&&hex(d.gestationSeal)&&
 text(d.actualLiveBirthEvidence)&&text(d.actualNeonatalSupportEvidence);
}
function lossDetails(d){
 return exact(d,['origin','minute','location','gestationSeal','actualEndEvidence'])&&
 d.origin===LOSS&&minute(d.minute)&&site(d.location)&&hex(d.gestationSeal)&&text(d.actualEndEvidence);
}
function table(w){
 const t=w.emergentPeople.natal;
 if(!Number.isSafeInteger(w.emergentPeople.counter)||w.emergentPeople.counter<0)throw Error('Original person identity counter invalid');
 if(t===undefined)return {version:1,gestations:{}};
 if(!exact(t,['version','gestations'])||t.version!==1||!t.gestations||
  typeof t.gestations!=='object'||Array.isArray(t.gestations))throw Error('Original natal records invalid');
 return t;
}
function verifyGestation(w,r){
 const q=r?.source,d=q?.witness?.details;
 if(!(exact(r,['source','seal','resolution'])||exact(r,['source','seal','resolution','development']))||!exact(q,['origin','worldSeed','catalogueVersion','witness','witnessHash','parents'])||
  q.origin!==CONCEPTION||q.worldSeed!==w.worldSeed||!O.supportsCatalogue(q.catalogueVersion,2)||
  q.catalogueVersion!==w.constitutionCatalogueVersion||r.seal!==hash(q)||
  !conceptionDetails(d)||!stamp(q.witness,d.minute,d.location)||q.witnessHash!==hash(q.witness)||
  !Array.isArray(q.parents)||q.parents.length!==2)return false;
 return q.parents.every((v,i)=>{
  const a=person(w,d.parentIds[i]),p=a.p;
  return exact(v,['actorId','originHash','groupedSeal','genotypeSeal','presence'])&&
   v.actorId===p.actorId&&v.originHash===p.originHash&&v.groupedSeal===a.grouped.seal&&
   v.genotypeSeal===a.genotype.seal&&p.birthSource.day<=Math.floor(d.minute/DAY)&&
   historicalShift(v.presence,p,d.minute,d.location);
 });
}
function inherit(w,source){
 const parents=source.parentIds.map(id=>person(w,id));
 const id={seed:w.worldSeed,actorId:source.childId,originHash:hash(source)},
  g=parents.map(a=>a.grouped),c=parents.map(a=>a.genotype),
  grouped=G.fromBirth(id,source,g),genotype=O.fromBirth(id,source,grouped,g,c),
  phenotype=P.birth(id,source,grouped,genotype,g,c);
 // Existing founder sources do not have independently established classic
 // biological Origin Pattern measures. Never fill them with potential,
 // clan title or assumed bloodline. Genetic expression is not neonatal
 // active physiology; no mature physical model or actual technique here.
 return {groupedPotential:grouped,congenitalOrigin:genotype,developmentalPhenotype:phenotype,
  biologicalOriginPattern:null,noLearnedCapability:true};
}
function birthSource(w,r,event,childId){
 const d=event.details,q=r.source;
 return {origin:'recorded-human-birth-v1',childId,parentIds:q.parents.map(p=>p.actorId),
  sourceHashes:q.parents.map(p=>p.originHash),birthWitnessHash:hash(event),
  constitutionCatalogueVersion:q.catalogueVersion,gestationSeal:r.seal,
  bornMinute:d.minute,birthplace:d.location};
}
function verifyResolution(w,r){
 const x=r.resolution;if(x===null)return true;
 const q=x?.source,d=q?.witness?.details,c=r.source.witness.details;
 if(!exact(x,['source','seal'])||x.seal!==hash(q)||q.gestationSeal!==r.seal||
  !stamp(q.witness,d?.minute,d?.location)||d.gestationSeal!==r.seal||
  d.minute<=c.minute||q.witnessHash!==hash(q.witness))return false;
 const carrier=person(w,c.gestationalParentId).p;
 if(!historicalShift(q.carrierPresence,carrier,d.minute,d.location))return false;
 if(q.origin===LOSS)return exact(q,['origin','gestationSeal','witness','witnessHash','carrierPresence'])&&lossDetails(d);
 if(q.origin!==BIRTH||!exact(q,['origin','gestationSeal','witness','witnessHash','carrierPresence','birth','child'])||
  !birthDetails(d)||d.minute-c.minute<MIN_DAYS*DAY||
  !actorId(q.birth?.childId)||q.birth.childId===carrier.actorId||
  q.birth.parentIds?.includes(q.birth.childId)||
  !eq(q.birth,birthSource(w,r,q.witness,q.birth.childId)))return false;
 const id=q.birth.childId.slice(9),n=Number(id.slice(7));
 if(!Number.isSafeInteger(n)||n>w.emergentPeople.counter||w.emergentPeople.people[id])return false;
 return eq(q.child,inherit(w,q.birth));
}
function verify(s){
 try{
  const w=realm(s),t=table(w),children=new Set(),events=new Set(),byCarrier=new Map(),materialProofs=new Set();
  for(const [seal,r] of Object.entries(t.gestations)){
   if(seal!==r.seal||!verifyGestation(w,r)||!verifyResolution(w,r)||!verifyDevelopment(w,r,s.world.minutes,events,materialProofs))return false;
   const start=r.source.witness.details,finish=r.resolution?.source.witness.details;
   if(start.minute>s.world.minutes||finish?.minute>s.world.minutes)return false;
   for(const key of [r.source.witnessHash,...(r.resolution?[r.resolution.source.witnessHash]:[])]){
    if(events.has(key))return false;events.add(key);
   }
   const id=r.resolution?.source.birth?.childId;
   if(id){if(children.has(id))return false;children.add(id);}
   const rows=byCarrier.get(start.gestationalParentId)||[];
   rows.push({start:start.minute,end:finish?.minute??Infinity});byCarrier.set(start.gestationalParentId,rows);
  }
  for(const a of Object.values(w.materialCustody?.accounts||{}))
   for(const row of a.childProvisionReceipts||[])if(!materialProofs.has(row.hash))return false;
  return [...byCarrier.values()].every(rows=>rows.sort((a,b)=>a.start-b.start).every((r,i)=>!i||rows[i-1].end<r.start));
 }catch{return false;}
}
function recordGestation(s,params={}){
 if(!exact(params,['witnessIndex']))throw Error('Natal recording accepts only the original witness index');
 const {witnessIndex}=params;
 const w=realm(s);if(!verify(s))throw Error('Original natal history failed replay');
 const e=witness(s,witnessIndex,CONCEPTION),d=e.details,t=table(w);
 if(!conceptionDetails(d))throw Error('Separate voluntary adult reproductive decisions and actual biological evidence required');
 if(Object.values(t.gestations).some(r=>r.source.witnessHash===hash(e)||
  r.source.witness.details.gestationalParentId===d.gestationalParentId&&
  (!r.resolution||r.resolution.source.witness.details.minute>=d.minute)))
  throw Error('Duplicate or overlapping gestation');
 const parents=d.parentIds.map(id=>{
  const a=person(w,id),p=a.p;return {actorId:id,originHash:p.originHash,
   groupedSeal:a.grouped.seal,genotypeSeal:a.genotype.seal,presence:currentShift(w,p,d.minute,d.location)};
 });
 const source={origin:CONCEPTION,worldSeed:w.worldSeed,catalogueVersion:w.constitutionCatalogueVersion,
  witness:e,witnessHash:hash(e),parents},r={source,seal:hash(source),resolution:null};
 if(!verifyGestation(w,r))throw Error('Original gestation could not be authenticated');
 w.emergentPeople.natal??=t;t.gestations[r.seal]=r;
 return {gestationSeal:r.seal,recorded:true,noClockOrRngChange:true};
}
function resolve(s,params={},kind=BIRTH){
 if(!exact(params,['witnessIndex']))throw Error('Natal recording accepts only the original witness index');
 const {witnessIndex}=params;
 const w=realm(s);if(!verify(s))throw Error('Original natal history failed replay');
 const e=witness(s,witnessIndex,kind),d=e.details,t=table(w),r=t.gestations[d.gestationSeal];
 if(!(kind===BIRTH?birthDetails(d):lossDetails(d))||!r||r.resolution)
  throw Error('Actual unresolved original gestation and outcome evidence required');
 const c=r.source.witness.details;
 if(d.minute<=c.minute||kind===BIRTH&&d.minute-c.minute<MIN_DAYS*DAY)
  throw Error('Supported full-term birth needs actual elapsed gestation');
 const carrier=person(w,c.gestationalParentId).p,carrierPresence=currentShift(w,carrier,d.minute,d.location);
 const source={origin:kind,gestationSeal:r.seal,witness:e,witnessHash:hash(e),carrierPresence};
 let counter=w.emergentPeople.counter;
 if(kind===BIRTH){
  if(!Number.isSafeInteger(counter+1))throw Error('Original person identity exhausted');
  const childId='emergent:person_'+(counter+1);
  if(w.emergentPeople.people[childId.slice(9)])throw Error('Original person identity already used');
  source.birth=birthSource(w,r,e,childId);source.child=inherit(w,source.birth);counter++;
 }
 const resolution={source,seal:hash(source)};
 // All source derivation before committing. The child reserves a genuine
 // person identity, but must not enter the adult work/cultivation scheduler.
 r.resolution=resolution;const previous=w.emergentPeople.counter;w.emergentPeople.counter=counter;
 if(!verify(s)){r.resolution=null;w.emergentPeople.counter=previous;throw Error('Natal resolution failed original replay');}
 return {resolved:true,childId:source.birth?.childId??null,bornMinute:source.birth?.bornMinute??null,noAdultScheduler:true,noClockOrRngChange:true};
}
// Age is derived from the actual natal instant and original 365-day
// calendar. Labels describe life/dependency only, never training gates.
function ageAt(born,at){
 const ageDays=Math.floor((at-born)/DAY),ageYears=Math.floor(ageDays/365);
 if(!minute(born)||!minute(at)||at<born)throw Error('Original child age requires elapsed world time');
 return {ageDays,ageYears,lifeBand:ageDays<28?'newborn':ageYears<1?'infancy':ageYears<3?'early childhood':
  ageYears<12?'childhood':ageYears<18?'adolescence':'adult age; adult life handoff not established',
  ordinaryAgeFactors:ageYears<=120?require('../rules/individual-physical-baseline').ageFactors(ageYears):null,
  ageModelNotMeasuredCapability:true};
}
const CARE_AREAS=Object.freeze(['nourishment','warmth-and-shelter','hygiene','rest','comfort','medical-support','supervision']);
const DEVELOPMENT_AREAS=Object.freeze(['movement','communication','sensory-discrimination','self-regulation','practical-learning']);
function developmentalDetails(d,b){
 if(!d||!minute(d.minute)||!site(d.location)||d.location!==b.birthplace||
  d.childId!==b.childId||!actorId(d.caregiverId)||!text(d.actualChildPresence)||
  d.minute<b.bornMinute)return false;
 if(d.origin===PROVISION){
  const age=ageAt(b.bornMinute,d.minute);
  return age.ageYears>=3&&age.ageYears<18&&exact(d,['origin','minute','location','childId','caregiverId','actualChildPresence','actualOpportunity','actualSuitablePreparation'])&&
   text(d.actualOpportunity)&&text(d.actualSuitablePreparation);
 }
 if(!text(d.caregiverVoluntaryEvidence))return false;
 const common=['origin','minute','location','childId','caregiverId','actualChildPresence','caregiverVoluntaryEvidence'];
 if(d.origin===CARE)return exact(d,[...common,'area','outcome','actualCareObservation'])&&
  CARE_AREAS.includes(d.area)&&['supported','unmet','uncertain'].includes(d.outcome)&&text(d.actualCareObservation);
 if(d.origin===DEVELOPMENT)return exact(d,[...common,'area','outcome','actualChildInitiative','actualTaskObservation','actualSupportAndLimits'])&&
  DEVELOPMENT_AREAS.includes(d.area)&&['demonstrated','partial','not-demonstrated'].includes(d.outcome)&&
  text(d.actualChildInitiative)&&text(d.actualTaskObservation)&&text(d.actualSupportAndLimits);
 return false;
}
function verifyDevelopment(w,r,now,events,materialProofs){
 if(r.development===undefined)return true;
 const b=r.resolution?.source.birth,rows=r.development;
 if(!b||!Array.isArray(rows)||!rows.length||rows.length>10000)return false;
 let previous=r.resolution.seal,prior=b.bornMinute;
 for(const row of rows){
  const q=row?.source,d=q?.witness?.details;
  if(!exact(row,['source','seal'])||!exact(q,['origin','birthSeal','childId','previous','witness','witnessHash','caregiverPresence','age',...(q?.origin===PROVISION?['material']:[])])||
   row.seal!==hash(q)||q.birthSeal!==r.resolution.seal||q.childId!==b.childId||
   q.previous!==previous||!developmentalDetails(d,b)||q.origin!==d.origin||
   !stamp(q.witness,d.minute,d.location)||q.witnessHash!==hash(q.witness)||
   events.has(q.witnessHash)||d.minute<prior||d.minute>now||
   !eq(q.age,ageAt(b.bornMinute,d.minute)))return false;
  const caregiver=person(w,d.caregiverId).p;
  if(caregiver.birthSource.day>Math.floor(d.minute/DAY)||
   !historicalShift(q.caregiverPresence,caregiver,d.minute,d.location))return false;
  if(q.origin===PROVISION){
   const m=q.material;
   if(m?.childId!==b.childId||m.birthSeal!==r.resolution.seal||m.witnessHash!==q.witnessHash||m.worldMinute!==d.minute||
    materialProofs.has(m.hash)||!require('../rules/material-handoffs').verifyChildProvision(w,caregiver.actorId,m))return false;
   materialProofs.add(m.hash);
  }
  events.add(q.witnessHash);previous=row.seal;prior=d.minute;
 }
 return true;
}
function recordDevelopment(s,params={},kind){
 if(!exact(params,['witnessIndex']))throw Error('Child recording accepts only the original witness index');
 const w=realm(s);if(!verify(s))throw Error('Original natal history failed replay');
 const e=witness(s,params.witnessIndex,kind),d=e.details,
  r=Object.values(table(w).gestations).find(x=>x.resolution?.source.birth?.childId===d.childId),
  b=r?.resolution?.source.birth;
 if(!b||!developmentalDetails(d,b))throw Error('Actual local child presence, voluntary support and scoped developmental evidence required');
 const rows=r.development??[];
 if(rows.some(x=>x.source.witnessHash===hash(e)))throw Error('This child observation is already recorded');
 const caregiver=person(w,d.caregiverId).p,presence=currentShift(w,caregiver,d.minute,d.location);
 const source={origin:kind,birthSeal:r.resolution.seal,childId:b.childId,
  previous:rows.at(-1)?.seal??r.resolution.seal,witness:e,witnessHash:hash(e),
  caregiverPresence:presence,age:ageAt(b.bornMinute,d.minute)};
 const had=Object.hasOwn(r,'development'),H=require('../rules/material-handoffs');
 let priorAccount;
 if(kind===PROVISION){
  const condition=require('../rules/unified').currentNpcWoundCondition(s,caregiver.actorId);
  if(condition?.workAndOrdinaryPracticeBlocked||condition?.terminal)
   throw Error('Actual caregiver must be physically capable of providing food');
  source.material=H.planChildProvision(w,caregiver.actorId,{childId:b.childId,birthSeal:r.resolution.seal,
   witnessHash:source.witnessHash,worldMinute:d.minute});
  priorAccount=clone(w.materialCustody.accounts[caregiver.actorId]);
 }
 const row={source,seal:hash(source)};
 try{
  if(kind===PROVISION)H.applyChildProvision(w,caregiver.actorId,source.material);
  r.development=[...rows,row];
  if(!verify(s))throw Error('Child observation failed original replay');
 }catch(e){
  if(had)r.development=rows;else delete r.development;
  if(priorAccount)w.materialCustody.accounts[caregiver.actorId]=priorAccount;
  throw e;
 }
 return {recorded:true,childId:b.childId,observationSeal:row.seal,age:clone(source.age),
  ...(kind===PROVISION?{provided:source.material.accepted,rationsSpent:source.material.quantity,
    noIngestionOrHealthInferred:true,noWorldOrPlayerRngOrClockChange:true}:
   {noClockOrRngChange:true,noAutomaticCapabilityOrResourceChange:true})};
}
function developmentalView(q,rows,now){
 const age=ageAt(q.birth.bornMinute,now);
 // A point observation is not continuous care, a current health certificate
 // or competence. No automatic adverse outcome is fabricated in gaps.
 const view=rows.map(r=>{
  const d=r.source.witness.details;
  return {seal:r.seal,minute:d.minute,age:clone(r.source.age),kind:r.source.origin,area:d.area,
   outcome:d.origin===PROVISION?(r.source.material.accepted?'provided':'declined'):d.outcome,caregiverId:d.caregiverId,observedLocation:d.location,
   actualObservation:d.origin===CARE?d.actualCareObservation:d.origin===PROVISION?d.actualOpportunity:d.actualTaskObservation,
   ...(d.origin===PROVISION?{rationsSpent:r.source.material.quantity,suitablePreparation:d.actualSuitablePreparation,noIngestionOrHealthInferred:true}:{}),
   ...(d.origin===DEVELOPMENT?{childInitiative:d.actualChildInitiative,supportAndLimits:d.actualSupportAndLimits}:{})};
 });
 const latest=Object.fromEntries(CARE_AREAS.map(area=>[area,view.findLast(x=>x.kind===CARE&&x.area===area)??null]));
 return {age,careObservations:latest,developmentalObservations:view.filter(x=>x.kind===DEVELOPMENT),
  ...(view.some(x=>x.kind===PROVISION)?{materialProvisionObservations:view.filter(x=>x.kind===PROVISION)}:{}),
  latestObservationMinute:view.at(-1)?.minute??q.birth.bornMinute,
  currentCareAndHealth:null,currentLocation:null,
  noContinuousCareOrCurrentConditionInferred:true,noAdultLifeHandoff:true};
}
function privateChild(s,id){
 const w=realm(s);if(!verify(s))throw Error('Original natal history failed replay');
 const r=Object.values(table(w).gestations).find(r=>r.resolution?.source.birth?.childId===id);
 if(!r)return null;
 const q=r.resolution.source,ageDays=Math.floor((s.world.minutes-q.birth.bornMinute)/DAY);
 return {privateToGM:true,childId:id,ageDays,birth:clone(q.birth),inheritance:clone(q.child),
  activePhysicalCapability:null,career:null,learnedTechniques:[],development:developmentalView(q,r.development??[],s.world.minutes),noAssumedPublicKnowledge:true};
}
module.exports=Object.freeze({CONCEPTION,BIRTH,LOSS,CARE,DEVELOPMENT,PROVISION,MIN_DAYS,verify,recordGestation,
 recordBirth:(s,p)=>resolve(s,p,BIRTH),recordEnd:(s,p)=>resolve(s,p,LOSS),
 recordCare:(s,p)=>recordDevelopment(s,p,CARE),recordDevelopment:(s,p)=>recordDevelopment(s,p,DEVELOPMENT),
 recordProvision:(s,p)=>recordDevelopment(s,p,PROVISION),privateChild});
