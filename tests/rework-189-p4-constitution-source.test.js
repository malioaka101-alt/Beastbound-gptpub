'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),
 Cap=require('../rules/meridian-constitution-capability'),Law=require('../rules/meridian-shared-original-advanced'),
 Build=require('../rules/build');
test('Stage IX retains separate original physical source and continuing upkeep law',()=>{
 const domain={formed:{domainId:'domain_test',sourceSeal:'formed',completedMinute:100,planSeal:'map',
  root:{interfaceId:'tissue_test',interfaceSeal:'tissue',route:{routeId:'original_route'},phenotypeSeal:'phenotype'}}};
 assert.equal(Cap.root(domain,'domain_test','tissue_test').domainCompletedMinute,100);
 assert.throws(()=>Cap.root(domain,'domain_test','other_tissue'),/same actually formed/);
 assert.throws(()=>Cap.root({},'domain_test','tissue_test'),/same actually formed/);
 const opts={meridians:12,gatesP:108,seaRings:1,extraordinary:1,webComplete:true,intentDepth:1};
 const prior=Build.meridianProfile(8,opts),next=Build.meridianProfile(9,opts);
 assert.equal(next.qi-prior.qi,150);assert.equal(next.flow,30);assert.equal(next.recovery,80);
 assert.equal(Law.law(9,{kind:'practice',minutes:45}).pointsNeeded,8);
 assert.equal(Law.law(9,{kind:'form',minutes:90}).qiSpent,10);
 assert.equal(Law.maintenance({minutes:45}).qiSpent,3);
 assert.equal(Law.maintenance({minutes:45}).staminaSpent,3);
});
test('Stage IX without its distinct source is rejected, not inferred from a stage number',()=>{
 const s={player:{meridian:{stage:9}},table:{powerPhysiology:{meridian:{advancedNetwork:{}}}}};
 assert.throws(()=>Cap.verify(s,null,null),/formation missing/);
 s.player.meridian.stage=8;assert.equal(Cap.verify(s,null,null),null);
});