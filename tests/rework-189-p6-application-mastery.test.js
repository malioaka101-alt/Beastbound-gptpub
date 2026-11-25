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
