'use strict';
const test=require('node:test'),A=require('node:assert/strict'),L=require('../rules/rift-shared-original-local-spatial-law');
const route={routeId:'actual_selected_route',planeId:'foreign_plane',openMinute:0,closesMinute:1000};
const rows=[];
function add(kind,minute,risk=0,degree='strong',options={}){
 const minutes=kind==='prepare'?45:10;
 return {seal:'receipt_'+minute,source:{kind,minute,minutes,riskAdjustment:risk,routeId:route.routeId,check:{success:!['failure','severe failure'].includes(degree),degree},...options}};
}
function degree(r,at=999){return L.walkMastery(route,r,at)[0];}
test('Only real completed selected route return awards traversal repeatability',()=>{
 const p=add('prepare',0),e=add('enter',45),b=add('return',55);
 A.equal(degree([p],44),undefined);A.equal(degree([p],45).degree,2);
 A.equal(degree([p,e,b],64).degree,2);A.equal(degree([p,e,b],65).degree,3);
 A.deepEqual(degree([p,e,b]).sourceSeals,[p.seal,e.seal,b.seal]);
 A.equal(degree([p,e,b,{...b}]).completedExcursions.length,1);
 A.equal(degree([p,e,add('return',55,0,'strong',{routeId:'other_route'})]).degree,2);
 A.equal(degree([p,e,add('return',990)]).degree,2);
});
test('Distinct pressure and a later higher envelope require separate actual strong excursions',()=>{
 const p=add('prepare',0),low=[add('enter',45),add('return',55)],
 same=[add('enter',65),add('return',75)],varied=[add('enter',85,3),add('return',95,3)],
 peak=[add('enter',105,6),add('return',115,6)];
 A.equal(degree([p,...low,...same]).degree,3);
 A.equal(degree([p,...low,...same,...varied]).degree,5);
 const all=[p,...low,...same,...varied,...peak],v=degree(all);
 A.equal(v.degree,6);A.equal(v.adaptations[0].entrySeal,peak[0].seal);
 A.equal(v.adaptations[0].returnSeal,peak[1].seal);
 A.equal(degree(all,124).degree,5);A.equal(v.noUniversalPortal,true);
 A.equal(v.noAdditionalNumericalBenefit,true);A.equal(v.completedExcursions.length,4);
});
test('A refusal gives no mastery; a real failure withdraws confidence, a retry return does not establish clean mastery',()=>{
 const p=add('prepare',0),low=[add('enter',45),add('return',55)],
 changed=[add('enter',65,3),add('return',75,3)],all=[p,...low,...changed];
 const refused=add('enter',85,6,'strong',{accepted:false,actualMinutes:5,check:null});
 A.deepEqual(degree([...all,refused]),degree(all));
 const e=add('enter',90,6),bad=add('return',100,6,'failure'),retry=add('return',110,6);
 const v=degree([...all,refused,e,bad,retry]);A.equal(v.degree,5);A.equal(v.currentDegree,1);
 A.equal(v.lastAdverse,110);A.equal(v.completedExcursions.length,2);A.equal(v.adaptations.length,0);
 const recovered=degree([...all,refused,e,bad,retry,add('enter',120),add('return',130)]);
 A.equal(recovered.currentDegree,3);A.equal(recovered.degree,5);
});
test('Read-only projection leaves original source and passage unchanged',()=>{
 const r=[add('prepare',0),add('enter',45),add('return',55)],before=JSON.stringify({route,r});
 degree(r);A.equal(JSON.stringify({route,r}),before);
 A.deepEqual(L.walkMastery({...route,routeId:'other_route'},r,999),[]);
});

 test('Actual adapted exterior entry and successful paired return establish scoped integration, not global immunity',()=>{
 const p=add('prepare',0),low=[add('enter',45),add('return',55)],varied=[add('enter',65,3),add('return',75,3)];
 const support={formationSeal:'formation',sourceSeal:'tested_adaptation',testedRisk:6,testedMinutes:90,controlDC:1};
 const e=add('enter',85,6,'strong',{walkAdaptationSupportProtocol:1,walkAdaptationSupport:support}),b=add('return',95,6);
 const all=[p,...low,...varied,e,b],v=degree(all);
 A.equal(v.degree,7);A.equal(v.integrations.length,1);A.equal(v.integrations[0].adaptationSeal,support.sourceSeal);A.equal(v.integrations[0].returnSeal,b.seal);
 A.equal(degree(all,104).degree,5);A.equal(degree([...all.slice(0,-2),add('enter',85,6),b]).degree,6);
 for(const bad of [{...support,testedRisk:3},{...support,testedMinutes:5},{...support,controlDC:0}])A.equal(degree([...all.slice(0,-2),add('enter',85,6,'strong',{walkAdaptationSupportProtocol:1,walkAdaptationSupport:bad}),b]).degree,6);
 A.equal(degree([...all,add('enter',105,6),add('return',115,6,'failure')]).currentDegree,0);
 A.equal(L.walkSpec('enter',10,6,20,3,1).dc,L.walkSpec('enter',10,6,20,3).dc-1);
 for(const kind of ['prepare','return'])A.deepEqual(L.walkSpec(kind,kind==='prepare'?45:10,6,20,3,1),L.walkSpec(kind,kind==='prepare'?45:10,6,20,3));
 A.equal(L.walkEntrySupport({...route,boundaryId:'foreign'},[],'enter',85,6,10),null);
 A.equal(L.walkEntrySupport({...route,boundaryId:'riftglass_wardline'},[],'return',85,6,10),null);
});

 test('Personal directional passage design needs real earlier integration, actual return, harder exceptional countertest',()=>{
 const p=add('prepare',0),low=[add('enter',45),add('return',55)],varied=[add('enter',65,3),add('return',75,3)],support={formationSeal:'formation',sourceSeal:'tested_adaptation',testedRisk:6,testedMinutes:90,controlDC:1};
 const protectedEntry=(minute,risk,degree,design)=>add('enter',minute,risk,degree,{walkAdaptationSupportProtocol:1,walkAdaptationSupport:support,...(design?{walkPassageDesignProtocol:1,walkPassageDesignResolution:design}:{})});
 const integrated=[p,...low,...varied,protectedEntry(85,6,'strong'),add('return',95,6)];
 A.equal(degree(integrated).degree,7);
 const request={method:'directional-pressure-plan',purpose:'innovation',designId:'directional_return',baseEntrySeal:integrated.at(-2).seal,entryRisk:3,returnRisk:6,returnByMinute:150,observation:'Measured separate exterior pressures for departure and approach.',countertest:'Test a real asymmetric pressure round trip without losing the route.'};
 A.equal(L.walkPassageDesign(route,integrated.slice(0,-1),105,3,request),false);
 A.equal(L.walkPassageDesign(route,integrated,105,6,request),false);
 A.equal(L.walkPassageDesign(route,integrated,105,3,{...request,returnRisk:3}),false);
 A.equal(L.walkPassageDesign(route,integrated,105,3,{...request,returnByMinute:1000}),false);
 const design=L.walkPassageDesign(route,integrated,105,3,request);A.ok(design);A.equal(design.noGuaranteedReturn,true);
 const e=protectedEntry(105,3,'strong',design),b=add('return',115,6);
 A.equal(degree([...integrated,e]).degree,7);A.equal(degree([...integrated,e,add('return',115,3)]).degree,7);
 A.equal(degree([...integrated,e,add('return',145,6)]).degree,7);
 const innovative=[...integrated,e,b],v=degree(innovative);A.equal(v.degree,8);A.equal(v.innovations[0].entrySeal,e.seal);
 A.equal(L.walkPassageDesign(route,innovative,125,3,{...request,returnByMinute:160}),false);
 const peakRequest={...request,purpose:'countertest',baseEntrySeal:e.seal,entryRisk:6,returnByMinute:165,countertest:'Repeat the actual route under a genuinely harder departure pressure.'};
 A.equal(L.walkPassageDesign(route,innovative,125,3,{...peakRequest,entryRisk:3}),false);
 A.equal(L.walkPassageDesign(route,innovative,125,6,{...peakRequest,returnByMinute:190}),false);
 const peak=L.walkPassageDesign(route,innovative,125,6,peakRequest);A.ok(peak);
 const peakEntry=protectedEntry(125,6,'exceptional',peak),peakReturn=add('return',135,6,'exceptional');
 A.equal(degree([...innovative,peakEntry,add('return',135,6,'strong')]).degree,8);
 const done=[...innovative,peakEntry,peakReturn],full=degree(done);A.equal(full.degree,9);A.equal(full.peaks[0].returnSeal,peakReturn.seal);
 A.equal(degree([...done,add('enter',145,6,'failure')]).degree,9);A.equal(degree([...done,add('enter',145,6,'failure')]).currentDegree,0);
 const before=JSON.stringify(done);degree(done);A.equal(JSON.stringify(done),before);
});
