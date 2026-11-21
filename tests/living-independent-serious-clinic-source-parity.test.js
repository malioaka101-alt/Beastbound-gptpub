'use strict';
// Pure original clinic law parity + actual-world fail-closed access.
// This is not a fictional NPC's funded admission, wound, physician,
// contract, clinic room or completed sixday stay.
const A=require('node:assert/strict'),E=require('../engine.js'),
 Rules=require('../rules'),Combat=require('../rules/combat'),
 Law=require('../rules/shared-original-clinic-recovery'),
 Clinic=require('../rules/independent-visitor-serious-clinic-consult');
A.equal(Clinic.CLINIC,'academy');
A.equal(Clinic.PHYSICIAN,'vale');
A.equal(E.LOCATIONS.academy.facilities.includes('clinic'),true);
A.equal(E.NPCS.vale.location,'academy');
A.equal(E.NPCS.vale.profession,'Origin-pattern physician');
A.equal(Clinic.CONSULT_MINUTES,15);
A.equal(Law.ORIGINAL_OWNER,'rules/clinic-care.js:recover');
A.equal(Law.DAYS,6);
A.equal(Law.COST_SCALES,3000);
const body=Combat.makeCombatant({
 name:'Disposable parity patient (not an actual spawned person)',
 toughness:3,defense:11,stamina:9,boxes:[3,2,1]
});
body.wounds=[1,1,0];
const existing=Law.project(body);
A.equal(existing.requiredStayDays,6);
A.equal(existing.requiredFeeScales,3000);
A.deepEqual(existing.woundsAfter,[0,0,0]);
A.equal(existing.noMedicalRoll,true);
A.equal(existing.noTimeOrMoneyChangedByProjection,true);
A.deepEqual(body.wounds,[1,1,0]);
for(const changed of [[1,0,0],[1,1,1]]){
 const attempt=structuredClone(body);attempt.wounds=changed;
 A.throws(()=>Law.project(attempt),/verified Serious wound|conscious/);
}
const s=E.newGame({seed:22577,name:'Separate Original Clinic Source Gate'});
const before=E.exportGame(s);
const gate=Rules.act(s,{
 system:'bond',operation:'npcVisitorClinicReadiness',params:{
  actorId:'emergent:person_999999',beastId:'beast_999999'
 }});
A.equal(gate.privateToGM,true);
A.equal(gate.canSeekOriginalClinic,false);
A.equal(gate.reason,'no-real-injured-current-Original-Combat-patient-at-the-actual-clinic');
A.equal(gate.originalExistingSixdayCourseFeeScales,3000);
A.equal(gate.originalExistingCourseDays,6);
A.equal(gate.noConsultationOrAdmissionOrPaymentOrHealingYet,true);
A.equal(E.exportGame(s),before,
 'A nonexistent NPC cannot receive a fictitious Combat injury, physician visit or paid care');
A.throws(()=>Rules.act(s,{
 system:'bond',operation:'npcVisitorClinicReadiness',params:{
  actorId:'emergent:person_999999',beastId:'beast_999999',
  originalCriticalWounds:0
 }}),/no invented injury, physician, fee, funding or treatment/);
A.throws(()=>Rules.act(s,{
 system:'bond',operation:'npcVisitorClinicConsult',params:{
  actorId:'emergent:person_999999',beastId:'beast_999999',
  witnessIndex:0,feeScales:1
 }}),/not chosen fee, bed, cure or consent/);
A.equal(E.exportGame(s),before);
console.log('INDEPENDENT ORIGINAL SERIOUS CLINIC PARITY: existing doctor, real 15-minute consult, 3000-Scale sixday cost, no false wounds or free care');
