'use strict';
const test=require('node:test'),A=require('node:assert/strict'),M=require('../rules/rift-domain-capability');
function row(minute,risk,mode='reinforce',success=true,area=4,duration=120,accepted=true){return {seal:'s'+minute,source:{kind:'domain',minute,actualMinutes:accepted?120:5,accepted,risk,witness:{details:{segmentId:'span',mode,areaSquareMetres:area,durationMinutes:duration}},check:accepted?{success,degree:success?'strong':'failure'}:null}};}
test('Domain supports at most two points and covers entire action at demonstrated pressure only',()=>{
 const rows=[row(0,3)];
 A.equal(M.support(rows,'span',119,5,0).mitigation,0);A.deepEqual(M.support(rows,'span',120,5,3),{mitigation:2,sourceSeal:'s0'});
 A.equal(M.support(rows,'span',238,5,0).mitigation,0);A.equal(M.support(rows,'span',120,5,6).mitigation,0);A.equal(M.support(rows,'foreign',120,5,0).mitigation,0);
 A.equal(M.support([row(0,6,'contour')],'span',120,5,0).mitigation,0);
});
test('same-mode construction control excludes refusals and uncompleted work; adverse construction cuts only that scope',()=>{
 const rows=[row(0,3)];
 A.equal(M.control(rows,row(119,3).source),null);
 A.equal(M.control(rows,row(240,3).source).controlDC,1);
 A.equal(M.control(rows,row(240,6).source),null);A.equal(M.control(rows,row(240,3,'redirect').source),null);
 A.equal(M.control(rows,row(240,3,'reinforce',true,5).source),null);
 A.equal(M.control(rows,row(240,3,'reinforce',true,4,121).source),null);
 rows.push(row(240,3,'reinforce',false,4,120,false));A.equal(M.control(rows,row(245,3).source).controlDC,1);
 rows.push(row(250,3,'reinforce',false));A.equal(M.control(rows,row(370,3).source),null);A.equal(M.profiles(rows,370)[0].completed.length,1);
});

test('Domain construction mastery uses the same scoped evidence but its own actual support receipts',()=>{
 const rows=[row(0,0),row(250,0),row(500,0,'reinforce',true,6,150),row(800,3,'reinforce',true,6,150)];
 const use={seal:'actual-fold',source:{kind:'fold',minute:925,minutes:5,segmentId:'span',check:{success:true},riskAdjustment:3,weaveEnvelopeProtocol:1,domainEnvelopeProtocol:1,domainMitigation:2,domainReceiptSeal:'s800',weaveMitigation:1,weaveReceiptSeal:'other'}};
 A.equal(M.profiles(rows,924)[0].mastery.degree,6);
 A.equal(M.profiles(rows,930,[use])[0].mastery.degree,7);
 A.equal(M.profiles(rows,930,[{...use,source:{...use.source,domainMitigation:0}}])[0].mastery.degree,6);
 const npc={seal:'npc-fold',source:{...use.source,identityOriginHash:'individual',mitigation:2,supportSeal:'s800',actualMinutes:5}};
 A.equal(M.profiles(rows,930,[npc])[0].mastery.degree,7);
 A.equal(M.profiles(rows,930,[{...npc,source:{...npc.source,mitigation:1}}])[0].mastery.degree,6);
});

test('Domain design uses its own duration, previous construction and exact pressure envelope',()=>{
 const rows=[row(0,3,'reinforce',true,6,120)];
 const a=row(300,3,'reinforce',true,6,120),pattern={purpose:'innovation',method:'partitioned-flow',designId:'personal_domain',baseSeal:'s0',cells:[{id:'east_cell',area:2},{id:'west_cell',area:4}],independentDesign:'Measured independent partitioned domain geometry and shared load.',countertest:'Observed local failure limit of each partition of the domain.'};
 a.source.witness.details.constructionDesign=pattern;const proof=M.design(rows,a.source);A.ok(proof);A.equal(proof.testedDuration,120);
 a.source.witness.details.constructionDesign={...pattern,baseSeal:'foreign'};A.equal(M.design(rows,a.source),false);
 a.source.witness.details.constructionDesign=pattern;a.source.risk=6;A.equal(M.design(rows,a.source),false);
});

test('Unified Domain projection keeps construction scopes separate and never mutates historical owner evidence',()=>{
 const rows=[row(0,3),{...row(300,0),seal:'other',source:{...row(300,0).source,witness:{details:{...row(300,0).source.witness.details,segmentId:'other_span'}}}}];
 const original=M.profiles(rows,500),before=JSON.stringify(original),result=M.masteryScopes(original);
 A.equal(result.length,2);A.deepEqual(result.map(x=>x.scope.segmentId),['span','other_span']);A.ok(result.every(x=>x.scope.stage===8&&x.noGlobalSpatialControl&&x.degree===2));
 result[0].sourceSeals.push('not_an_owner_receipt');A.equal(JSON.stringify(original),before);
});
