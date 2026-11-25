'use strict';
const C=require('./core'),M=require('./independent-soul-body-application-mastery');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const protocol=w=>w.details?.adaptationFrom===undefined?1:2;
function resolution(rows,q,kind){
 const adapt=kind==='soul'?M.soulAdaptation:M.bodyAdaptation,control=kind==='soul'?M.soulControl:M.bodyControl;
 const p=protocol(q.witness),v=p===2?adapt(rows,q):undefined;
 if(p===2&&!v)return false;
 return {masteryProtocol:p,masteryControl:v?null:control(rows,q),...(p===2?{adaptationResolution:v}:{})};
}
function matches(rows,q,kind){
 const v=resolution(rows,q,kind);
 return !!v&&v.masteryProtocol===q.masteryProtocol&&eq(v.masteryControl,q.masteryControl)&&eq(v.adaptationResolution,q.adaptationResolution);
}
const dc=(base,v)=>base-(v.masteryControl?.controlDC??0)+(v.adaptationResolution?.coordinationDC??0);
function replay(q,modifier,dc){
 if(!int(q.rngBefore,1,4294967295)||!int(q.rngAfter,1,4294967295))return false;
 const rng={rngState:q.rngBefore},roll=C.die(rng,20),expected={dice:[roll],...C.resolvedCheck(roll,modifier,dc)};
 return q.rngAfter===rng.rngState&&eq(q.check,expected);
}
const prefix=(rows,minute)=>rows.filter(x=>x.source.masteryProtocol&&x.source.minute+x.source.actualMinutes<=minute);
const wounds=x=>Array.isArray(x)&&x.length===3&&x.every(n=>int(n,0,100));
module.exports={eq,int,resolution,matches,dc,replay,prefix,wounds,M};
