'use strict';
// Non-story-specific physical travel: the real GM-owned LivedPlaces clock/
// arrival witness, measured mode, original Combat bodies and atomic commit.
// These checks never invent a beast bond, unconscious-carriage permission,
// presence, wildlife consent, road, NPC opinion or medical outcome.
const test=require('node:test'),A=require('node:assert/strict'),
 E=require('../engine'),Combat=require('../rules/combat'),
 Q=require('../rules/typed-quantity'),Lived=require('../world/lived-places'),
 C=require('../rules/physical-journey-custody'),
 Walk=require('../rules/tactical-companion-journey'),
 Carry=require('../rules/tactical-severe-transport');
const journey='The GM has already witnessed the full ordinary forest-road journey, resolved the weather and established the actual destination and pace.';
const newWorld=(seed)=>E.newGame({seed,name:'Custody Test',path:'undecided'});
function destination(s){return s.world.location==='forest'?'crossing':'forest';}
function actualTravel(s){
 const from=s.world.location,to=destination(s),start=s.world.minutes,
  res=Lived.travel(s,{destinationId:to,minutes:75,journey,uncontested:true});
 A.equal(res.arrived,true);
 return {from,to,start,minutes:75};
}
function combatant(s,id,status='ok',wounds=[0,0,0],stamina=10){
 Combat.register(s,{id,name:'Actual original '+id,toughness:6,defense:12,stamina:10,boxes:[3,2,1]});
 const body=s.table.combatants[id];body.status=status;body.wounds=[...wounds];body.stamina=stamina;
 return body;
}
test('generic exact geometry allows distinct freely GM-authored physical modes but never imaginary distance or time',()=>{
 for(const spec of [
  {distance:Q.make('distance','110000'),speed:Q.make('speed','1000'),minutes:4,maxDistance:3000000,maxSpeed:1000},
  {distance:Q.make('distance','5000000'),speed:Q.make('speed','100000'),minutes:1,maxDistance:5000000,maxSpeed:100000}
 ]){
  const x=C.geometry(spec);
  A.equal(x.noVehiclePartnerOrExtraForceInvented,true);
 }
 A.throws(()=>C.geometry({distance:Q.make('distance','60001'),
  speed:Q.make('speed','1000'),minutes:1,maxDistance:100000,maxSpeed:1000}),
 /exceeds that individual physical travel mode/);
 A.throws(()=>C.geometry({distance:Q.make('force','400'),
  speed:Q.make('speed','1000'),minutes:1,maxDistance:50000,maxSpeed:1000}),
 /actually witnessed time, distance, speed/);
 A.throws(()=>C.geometry({distance:Q.make('distance','1'),
  speed:Q.make('speed','1'),minutes:0,maxDistance:50000,maxSpeed:1000}),
 /actually witnessed time/);
});
test('one source-signed original world route verifies for any independent physical cargo or companion',()=>{
 const s=newWorld(1895101);
 A.throws(()=>C.journey(s,{from:s.world.location,to:destination(s),
  start:s.world.minutes,minutes:75}),/No signed original actual completed world journey/);
 const q=actualTravel(s),proof=C.journey(s,q);
 A.equal(proof.originalJourneyHash.length,64);
 A.equal(proof.originalJourney.source,Lived.JOURNEY);
 A.equal(proof.noPersonOrPatientMovementInferred,true);
 A.throws(()=>C.journey(s,{...q,minutes:74}),
  /No signed original actual completed world journey/);
 const forged=structuredClone(s);
 forged.table.realm.livedPlaces.journeys.at(-1).describedRoute='Invented new road to fake location';
 A.throws(()=>C.journey(forged,q),/No signed original actual completed world journey/);
 const switched=structuredClone(s);switched.world.location=q.from;
 A.throws(()=>C.journey(switched,q),/No signed original actual completed world journey/);
});
test('one original Combat source conserves walking and unconscious carried bodies with different costs',()=>{
 for(const [mode,patientStatus,patientWounds,costA,costP] of [
  ['walking','ok',[1,0,0],1,1],
  ['carried','incapacitated',[0,1,0],5,0]
 ]){
  const s=newWorld(1895102),a=combatant(s,'carrier_'+mode),
   p=combatant(s,'patient_'+mode,patientStatus,patientWounds,8);
  const originalA=C.body(a),originalP=C.body(p);
  const response=C.transfer({carrier:a,patient:p,
   beforeCarrier:originalA,beforePatient:originalP,
   carrierCost:costA,patientCost:costP});
  A.equal(response.noHealingOrExtraPatientMovement,true);
  A.equal(a.stamina,10-costA);
  A.equal(p.stamina,8-costP);
  A.equal(p.status,patientStatus);
  A.deepEqual(p.wounds,patientWounds);
  A.throws(()=>C.transfer({carrier:a,patient:p,
   beforeCarrier:originalA,beforePatient:originalP,
   carrierCost:costA,patientCost:costP}),/Canonical patient\/escort body changed/);
  const forged=structuredClone(originalP);forged.wounds[0]++;
  A.throws(()=>C.transfer({carrier:a,patient:p,
   beforeCarrier:C.body(a),beforePatient:forged,
   carrierCost:costA,patientCost:costP}),/Canonical patient\/escort body changed/);
 }
});
test('original world travel and all its ticks are rolled back unless the completed physical custody validates',()=>{
 const s=newWorld(1895103),before=JSON.stringify(s),from=s.world.location,startMinute=s.world.minutes;
 A.throws(()=>C.atomic(s,trial=>{
  const q=actualTravel(trial);
  C.journey(trial,q);
  throw Error('Original patient condition changed after world route');
 }),/Original patient condition changed/);
 A.equal(JSON.stringify(s),before,'Failed post-route body check cannot leave time, visited places or ecology changed');
 const result=C.atomic(s,trial=>{
  const q=actualTravel(trial);
  const signed=C.journey(trial,q);
  return {arrived:true,signedJourney:signed.originalJourneyHash};
 });
 A.equal(result.arrived,true);
 A.equal(s.world.location,destination({world:{location:from}}));
 A.equal(s.world.minutes,startMinute+75);
 A.equal(C.journey(s,{from,to:s.world.location,start:startMinute,minutes:75}).originalJourneyHash,
  result.signedJourney);
});
test('narrow historical wrappers cannot move source-free patients or rewrite v1 campaigns',()=>{
 const s=newWorld(1895104),before=JSON.stringify(s);
 A.throws(()=>Walk.travel(s,{beastId:'nonexistent',destinationId:destination(s),
   minutes:75,journey,uncontested:true,witnessIndex:0}),
 /Current safe mortal-world journey is required|Actually present ambulatory companion/);
 A.throws(()=>Carry.transport(s,{patientId:'nonexistent',destinationId:destination(s),
   minutes:75,journey,uncontested:true,witnessIndex:0}),
 /Patient transport cannot begin|previously evacuated immobile animal/);
 A.equal(JSON.stringify(s),before);
});
