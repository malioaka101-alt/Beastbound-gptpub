'use strict';
const test=require('node:test'),A=require('node:assert/strict'),M=require('../rules/independent-soul-body-application-mastery');
const check={success:true,degree:'strong'};
const soul=(minute,radius,plannedMinutes,extra={})=>({seal:'s'+minute,source:{kind:'pulse',minute,actualMinutes:plannedMinutes,plannedMinutes,radius,
 sustainedUntil:minute+plannedMinutes,accepted:true,check,formationSeal:'soul-root',identityScope:{fieldId:'self'},site:'site',
 stabilityBefore:100,stabilityAfter:100,witness:{details:{independentCounter:'known resistance',personalBoundary:'own boundary'}},...extra}});
test('Soul mastery uses completed paid owner pulse evidence only; never extrapolates radius and time separately',()=>{
 const rows=[soul(0,2,20),soul(30,4,10)],scope=M.soulScope(rows[0].source);
 A.equal(M.soulProfile(rows,scope,39).degree,2);
 A.equal(M.soulProfile(rows,scope,40).degree,5);
 A.equal(M.soulControl(rows,soul(41,4,20).source),null);
 A.equal(M.soulControl(rows,soul(41,4,10).source).controlDC,1);
 A.equal(M.soulControl(rows,soul(41,2,10,{site:'other'}).source),null);
 A.equal(M.soulControl(rows,soul(41,2,10,{formationSeal:'other'}).source),null);
 rows.push(soul(45,2,10,{accepted:false,check:null}));
 A.equal(M.soulControl(rows,soul(56,2,10).source).controlDC,1);
 rows.push(soul(60,2,10,{check:{success:false,degree:'failure'},sustainedUntil:null}));
 A.equal(M.soulProfile(rows,scope,70).degree,5);
 A.equal(M.soulControl(rows,soul(71,2,10).source),null);
 rows.push(soul(80,2,20),soul(110,4,10));
 A.equal(M.soulControl(rows,soul(121,2,10).source).controlDC,1);
});
const assume=(minute,duration,extra={})=>({seal:'a'+minute,source:{kind:'assume',minute,actualMinutes:1,duration,activeFrom:minute+1,activeUntil:minute+1+duration,
 accepted:true,check,site:'site',earned:{formationSeal:'body-root'},woundsBefore:[0,0,0],woundsAfter:[0,0,0],
 witness:{details:{environmentObserved:'same environment',safeReversionCounter:'same return'}},...extra}});
const release=(minute,activation,extra={})=>({seal:'r'+minute,source:{kind:'release',minute,actualMinutes:1,accepted:true,activationSeal:activation.seal,
 site:'site',earned:{formationSeal:'body-root'},woundsBefore:[0,0,0],woundsAfter:[0,0,0],
 witness:{details:{voluntarySelfWithdrawal:true}},...extra}});
test('Body mastery requires actual completed, voluntary held expressions and never counts planned duration as achieved',()=>{
 const a=assume(0,60),b=assume(40,60),rows=[a,release(11,a),b,release(61,b)],scope=M.bodyScope(a.source);
 A.equal(M.bodyProfile(rows,scope,61).degree,2);
 A.equal(M.bodyProfile(rows,scope,62).degree,5);
 A.equal(M.bodyControl(rows,assume(70,21).source),null);
 A.equal(M.bodyControl(rows,assume(70,20).source).controlDC,1);
 A.equal(M.bodyControl(rows,assume(70,20,{site:'foreign'}).source),null);
 A.equal(M.bodyControl(rows,assume(70,20,{woundsBefore:[1,0,0]}).source),null);
 const variant={details:{environmentObserved:'changed environment',safeReversionCounter:'same return',adaptationFrom:b.seal}};
 A.ok(M.bodyAdaptation(rows,assume(70,20,{witness:variant}).source));
 A.equal(M.bodyAdaptation(rows,assume(70,20,{witness:variant,woundsBefore:[1,0,0]}).source),false);
 A.equal(M.bodyProfile([a,release(11,a,{woundsBefore:[1,0,0],woundsAfter:[1,0,0]}),b,release(61,b)],scope,62).degree,2);
 A.equal(M.bodyProfile([a,release(1,a),b,release(61,b)],scope,62).degree,2);
 A.equal(M.bodyProfile([a,release(11,a),b,release(61,b,{activationSeal:'foreign'})],scope,62).degree,2);
 rows.push(assume(80,60,{check:{success:false,degree:'failure'}}));
 A.equal(M.bodyControl(rows,assume(82,10).source),null);
 A.equal(M.bodyProfile(rows,scope,82).degree,5);
});

test('combined Soul scope needs actual adaptation, distinct coupled conditions, independent schedule and exceptional greater workload',()=>{
 const rows=[soul(0,2,20),soul(30,4,10)],scope=M.soulScope(rows[0].source),other='distinct resistance',phrase='Actual measured independent bounded condition and safe self control.';
 const adapted=soul(50,2,10,{masteryProtocol:2,witness:{details:{independentCounter:other,personalBoundary:'own boundary',adaptationFrom:'s0'}}});
 adapted.source.adaptationResolution=M.soulAdaptation(rows,adapted.source);A.ok(adapted.source.adaptationResolution);rows.push(adapted);
 const base={method:'coupled',adaptationSeal:adapted.seal,measuredMinutes:5,phases:[{focus:'both',minutes:5}]};
 function candidate(minute,pattern,extra={}){return soul(minute,2,pattern.measuredMinutes,{masteryProtocol:3,witness:{details:{independentCounter:'known resistance',personalBoundary:'own boundary',controlPattern:pattern,bothConditionsMeasured:true,actualCombinedCondition:phrase,actualIndependentCountertest:phrase,actualSelfBoundedControl:phrase,independentlyDesignedControl:true,...extra}}});}
 const bad=candidate(70,{...base,adaptationSeal:'foreign'});A.equal(M.resolveVariant(rows,bad.source,'soul'),false);
 A.equal(M.resolveVariant(rows,candidate(70,base,{bothConditionsMeasured:false}).source,'soul'),false);
 const c=candidate(70,base);c.source.adaptationResolution=M.resolveVariant(rows,c.source,'soul');A.ok(c.source.adaptationResolution);rows.push(c);A.equal(M.soulProfiles(rows,75)[0].degree,7);
 const feedback={method:'feedback',adaptationSeal:adapted.seal,integrationSeal:c.seal,design:'A genuine independently devised phased feedback switching procedure.',measuredMinutes:5,phases:[{focus:'primary',minutes:1},{focus:'both',minutes:3},{focus:'secondary',minutes:1}]};
 const i=candidate(80,feedback);i.source.adaptationResolution=M.resolveVariant(rows,i.source,'soul');A.ok(i.source.adaptationResolution);rows.push(i);A.equal(M.soulProfiles(rows,85)[0].degree,8);
 const invalid=candidate(90,{...feedback,measuredMinutes:11,phases:[{focus:'primary',minutes:2},{focus:'both',minutes:7},{focus:'secondary',minutes:2}]});A.equal(M.resolveVariant(rows,invalid.source,'soul'),false);
 const weakerPhase=candidate(90,{...feedback,measuredMinutes:10,phases:[{focus:'primary',minutes:5},{focus:'both',minutes:1},{focus:'secondary',minutes:4}]});A.equal(M.resolveVariant(rows,weakerPhase.source,'soul').peakSourceSeals.length,0);
 const stronger=candidate(90,{...feedback,measuredMinutes:10,phases:[{focus:'primary',minutes:2},{focus:'both',minutes:6},{focus:'secondary',minutes:2}]});stronger.source.adaptationResolution=M.resolveVariant(rows,stronger.source,'soul');stronger.source.check={success:true,degree:'exceptional'};rows.push(stronger);
 A.equal(M.soulProfiles(rows,99)[0].degree,8);A.equal(M.soulProfiles(rows,100)[0].degree,9);
 rows.push(soul(110,2,5,{check:{success:false,degree:'failure'},sustainedUntil:null}));A.equal(M.soulProfiles(rows,115)[0].degree,9);A.equal(M.soulProfiles(rows,115)[0].integrations.some(x=>x.currentlyApplicable),false);
 A.equal(M.resolveVariant(rows,candidate(116,base).source,'soul'),false);
});


test('Distinct same-envelope spiritual regulation and voluntary physiological return demonstrate stable control, never a larger envelope',()=>{
 const phrase='Actual measured distinct bounded demand with an independently observed safe limit and voluntary return.';
 const v=method=>({method,observedDemand:phrase,safeLimit:phrase});
 const sr=[soul(0,2,10),soul(20,2,10)];for(const r of sr)r.source.witness.details.boundedVariation=v('steady-field');
 const scope=M.soulScope(sr[0].source);A.equal(M.soulProfile(sr,scope,30).degree,3);
 sr.push(soul(40,2,10));sr.at(-1).source.witness.details.boundedVariation=v('feedback-correction');
 A.equal(M.soulProfile(sr,scope,49).degree,3);A.equal(M.soulProfile(sr,scope,50).degree,5);
 A.equal(M.soulControl(sr,soul(51,2,10).source).controlDC,1);A.equal(M.soulControl(sr,soul(51,2,11).source),null);A.equal(M.soulControl(sr,soul(51,3,10).source),null);
 A.equal(M.variation({witness:{details:{boundedVariation:v('controlled-tension')}}},'soul'),false);
 const br=[],a=assume(0,60),b=assume(30,60),c=assume(60,60);a.source.witness.details.boundedVariation=v('resting-control');b.source.witness.details.boundedVariation=v('controlled-tension');c.source.witness.details.boundedVariation=v('controlled-tension');
 const ret=(q,minute,confirm)=>release(minute,q,{witness:{details:{voluntarySelfWithdrawal:true,...(confirm?{completedVariationSeal:q.seal,observedBoundedVariation:q.source.witness.details.boundedVariation,actualBoundedVariationCompleted:true,actualObservedControlReturn:phrase}:{})}}});
 br.push(a,ret(a,11,true),b,ret(b,41,false));const bs=M.bodyScope(a.source);A.equal(M.bodyProfile(br,bs,42).degree,3);
 br.push(c,ret(c,71,true));A.equal(M.bodyProfile(br,bs,71).degree,3);A.equal(M.bodyProfile(br,bs,72).degree,5);
 A.equal(M.bodyControl(br,assume(73,10).source).controlDC,1);A.equal(M.bodyControl(br,assume(73,11).source),null);
});
