'use strict';
const test=require('node:test'),A=require('node:assert/strict'),M=require('../rules/rift-weave-capability');
function row(minute,risk,mode='reinforce',success=true,area=4,duration=60){return {seal:'s'+minute,source:{kind:'weave',minute,actualMinutes:45,accepted:true,riskAdjustment:risk,witness:{details:{segmentId:'span',mode,areaSquareMetres:area,supportMinutes:duration}},check:{success,degree:success?'strong':'failure'}}};}
test('local support covers entire duration and demonstrated pressure without borrowing future or foreign layers',()=>{
 const rows=[row(0,3)];
 A.equal(M.support(rows,'span',44,5,0).mitigation,0);A.equal(M.support(rows,'span',45,60,3).mitigation,1);
 A.equal(M.support(rows,'span',46,60,3).mitigation,0);A.equal(M.support(rows,'span',45,5,6).mitigation,0);A.equal(M.support(rows,'foreign',45,5,0).mitigation,0);
 A.equal(M.support([row(0,6,'redirect')],'span',45,5,0).mitigation,0);
});
test('construction familiarity is mode, segment, area, duration and pressure specific; adverse work cuts current benefit',()=>{
 const rows=[row(0,3)],q=row(120,3).source;
 A.equal(M.control(rows,q).controlDC,1);
 A.equal(M.control(rows,row(120,6).source),null);A.equal(M.control(rows,row(120,3,'reshape').source),null);
 A.equal(M.control(rows,row(120,3,'reinforce',true,5).source),null);
 A.equal(M.control(rows,row(120,3,'reinforce',true,4,61).source),null);
 rows.push(row(120,3,'reinforce',false));A.equal(M.control(rows,row(180,3).source),null);
 A.equal(M.profiles(rows,180)[0].completed.length,1);A.equal(M.profiles(rows,180)[0].currentConstruction.length,0);
});

test('Construction mastery is earned from actual scoped work and an adapted layer supporting a completed action',()=>{
 const rows=[row(0,0),row(120,0),row(240,0,'reinforce',true,6,90),row(360,3,'reinforce',true,6,90)];
 const profile=(minute,uses=[])=>M.profiles(rows,minute,uses)[0].mastery;
 A.equal(M.profiles(rows,44).length,0);A.equal(profile(45).degree,2);A.equal(profile(165).degree,3);A.equal(profile(285).degree,5);A.equal(profile(405).degree,6);
 const use={seal:'fold',source:{kind:'fold',minute:410,minutes:5,segmentId:'span',check:{success:true},riskAdjustment:3,weaveEnvelopeProtocol:1,domainEnvelopeProtocol:1,weaveMitigation:1,weaveReceiptSeal:'s360',domainMitigation:0}};
 A.equal(profile(414,[use]).degree,6);A.equal(profile(415,[use]).degree,7);A.deepEqual(profile(415,[use]).integrations[0].sourceSeals,['s360','fold']);
 for(const change of [{segmentId:'foreign'},{riskAdjustment:6},{weaveReceiptSeal:'s240'},{domainMitigation:2},{minute:494},{check:{success:false}}])A.equal(profile(600,[{...use,source:{...use.source,...change}}]).degree,6);
 rows.push(row(510,3,'reinforce',false));A.equal(profile(555,[use]).degree,7);A.equal(profile(555,[use]).currentDegree,0);A.equal(profile(555,[use]).currentlyApplicable,false);
 A.equal(profile(555,[use]).noAdditionalNumericalBenefit,true);
});

test('Actual partitioned construction and changed-envelope exceptional countertest earn degrees VIII and IX only after integrated support',()=>{
 const rows=[row(0,0),row(120,0),row(240,0,'reinforce',true,6,90),row(360,3,'reinforce',true,6,90)];
 const use={seal:'fold',source:{kind:'fold',minute:410,minutes:5,segmentId:'span',check:{success:true},riskAdjustment:3,weaveEnvelopeProtocol:1,domainEnvelopeProtocol:1,weaveMitigation:1,weaveReceiptSeal:'s360',domainMitigation:0}};
 const pattern={purpose:'innovation',method:'partitioned-flow',designId:'personal_partition',baseSeal:'s360',cells:[{id:'left_cell',area:3},{id:'right_cell',area:3}],independentDesign:'Personally devised adjacent cells with a measured shared load path.',countertest:'Independent measured separation and failure of each local cell.'};
 function add(at,risk,area,duration,pattern,degree='strong'){
  const a=row(at,risk,'reinforce',true,area,duration);a.source.witness.details.constructionDesign=pattern;
  const proof=M.design(rows,a.source);A.ok(proof);a.source.constructionDesignProtocol=1;a.source.constructionDesignResolution=proof;a.source.check.degree=degree;rows.push(a);return a;
 }
 const invalid=row(600,3,'reinforce',true,6,90);invalid.source.witness.details.constructionDesign={...pattern,cells:[{id:'left_cell',area:4},{id:'right_cell',area:3}]};A.equal(M.design(rows,invalid.source),false);
 const a=add(600,3,6,90,pattern);A.equal(M.profiles(rows,645,[])[0].mastery.degree,6);A.equal(M.profiles(rows,645,[use])[0].mastery.degree,8);
 const peak={...pattern,purpose:'countertest',baseSeal:a.seal,countertest:'Actual independent increased local pressure and partition failure countertest.'};
 const same=row(800,3,'reinforce',true,6,90);same.source.witness.details.constructionDesign=peak;A.equal(M.design(rows,same.source),false);
 const b=add(800,6,6,90,peak,'exceptional');A.equal(M.profiles(rows,844,[use])[0].mastery.degree,8);
 const result=M.profiles(rows,845,[use])[0].mastery;A.equal(result.degree,9);A.deepEqual(result.peaks[0].sourceSeals,['s360','fold',a.seal,b.seal]);
 const lower={...use,source:{...use.source,weaveReceiptSeal:'s240',riskAdjustment:0,minute:290}};A.equal(M.profiles(rows,845,[lower])[0].mastery.degree,6);
 rows.push(row(1000,3,'reinforce',false));A.equal(M.profiles(rows,1045,[use])[0].mastery.degree,9);A.equal(M.profiles(rows,1045,[use])[0].mastery.currentDegree,0);
});
