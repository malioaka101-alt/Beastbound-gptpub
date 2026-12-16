'use strict';
const test=require('node:test'),A=require('node:assert/strict'),
 Crypto=require('node:crypto'),E=require('../engine'),
 Lives=require('../world/wild-lives')._debug;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const place=E.LOCATIONS.forest||E.LOCATIONS.crossing;
function scene(){
 const id='beast_one',species='fenfox',site='forest',
  ev={type:'encounter',text:'You find a wild '+E.SPECIES[species].name+
   ' near '+place.name+
   '. It appears still. It has not agreed to approach or partner with you.',
   details:{origin:'engine-local-wildlife-encounter',beastId:id,
    species,location:site,mood:'still',patientOnly:true,
    originalSearchWitnessHash:'search',originalPlayerCheckHash:'check',
    noMedicalAidOrConsentEstablished:true}};
 const rec={origin:'genuine-reencounter',beastId:id,location:site,
  worldMinute:90,originalSourceHash:'source',
  encounterHash:hash(ev),patientOnly:true,searchWitnessHash:'search',
  checkRollHash:'check',originalEncounterEvent:ev};
 const b={id,species,sapience:1,relationship:'wild',
  individualLife:{sourceHash:'source',returnEncounters:[rec],
   searchAttempts:[{beastId:id,worldMinute:90,site,found:true,
    patientOnly:true,searchWitnessHash:'search',checkRollHash:'check'}]}};
 const encounter={beastId:id,threat:false,patientOnly:true,
  patientWitnessSeal:hash(ev)};
 return {s:{mechanicsVersion:2,world:{location:site,minutes:92}},
  b,encounter,loc:{name:place.name}};
}
test('original search proof remains usable without a retained short log',()=>{
 const x=scene();
 A.deepEqual(Lives.verifiedImmobilePatientEncounter(
  x.s,x.b,x.encounter,x.loc),x.b.individualLife.returnEncounters[0].originalEncounterEvent);
});
test('a swapped search check, different site or fabricated source is rejected',()=>{
 const x=scene();
 x.b.individualLife.searchAttempts[0].checkRollHash='not-check';
 A.throws(()=>Lives.verifiedImmobilePatientEncounter(
  x.s,x.b,x.encounter,x.loc),/original successful local search/);
 const y=scene();y.s.world.location='ruins';
 A.throws(()=>Lives.verifiedImmobilePatientEncounter(
  y.s,y.b,y.encounter,y.loc),/original successful local search/);
});
