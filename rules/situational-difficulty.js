'use strict';
// Beastbound Master Prompt §45: suggested DCs describe uncertainty,
// not fixed action names. The original subsystem owns the base and
// establishes feasibility, costs and opposition. The GM's current
// source observation describes actual independent constraints, not a
// player-supplied DC. No new RNG or universal rank modifier.
const AXES=new Set(['visibility','terrain','access','target-exposure','timing','precision','preparation','interference','support','task-complexity','material-condition','information-quality','environmental-stress','social-circumstances','time-pressure']);
const LEVEL=Object.freeze({'decisive-advantage':-18,'major-advantage':-12,'substantial-advantage':-8,
 'minor-advantage':-3,neutral:0,'minor-obstacle':3,'substantial-obstacle':8,'major-obstacle':12,'extreme-obstacle':20});
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function validate(context){
 if(context===undefined)return [];
 if(!context||Object.keys(context).sort().join('|')!=='factors|observation|version'||context.version!==2||
  !prose(context.observation)||!Array.isArray(context.factors)||context.factors.length>AXES.size)
  throw Error('Current source-backed situational difficulty observation required');
 const axes=new Set();
 for(const f of context.factors){
  if(!f||Object.keys(f).sort().join('|')!=='axis|level|reason'||!AXES.has(f.axis)||axes.has(f.axis)||
   !Object.hasOwn(LEVEL,f.level)||!prose(f.reason))
   throw Error('Independent witnessed difficulty factors required; no duplicated axis or raw DC');
  axes.add(f.axis);
 }
 return context.factors;
}
// A relevant situation can radically alter DC. Do not cap variations to
// +/-2 or +/-5. Different axes may combine but the GM must not count
// the same fact twice or count training/body/gear already in a modifier.
function derive(base,context){
 if(!Number.isInteger(base)||base<1||base>100)throw Error('Original owner difficulty or resistance reference required');
 const factors=validate(context),delta=factors.reduce((n,x)=>n+LEVEL[x.level],0);
 return {dc:Math.max(2,Math.min(100,base+delta)),base,delta};
}
function forActor(d,actor){
 const c=d?.difficultyContexts;
 if(c===undefined)return undefined;
 if(!c||typeof c!=='object'||Array.isArray(c)||Object.keys(c).some(k=>!['player','opponent','operation','playerCritical','opponentCritical','playerMorale','opponentMorale','partnerCritical','partnerMorale'].includes(k)))
  throw Error('Only original actor-specific contextual difficulty observations are supported');
 for(const v of Object.values(c))validate(v);
 return c[actor];
}
// Candidate native witnessed checks opt in explicitly. An unmarked
// historical receipt retains its original resolution even if its story
// happened to contain a context field. No additional proof ledger or die.
function witnessed(base,q,candidate){
 if(q.situationalProtocol===undefined)return base;
 if(!candidate||q.situationalProtocol!==1||q.offscreenOpportunity!==undefined||!q.witness||!Number.isInteger(base))
  throw Error('Actual candidate witnessed uncertain operation required for situational resolution');
 const context=forActor(q.witness.details,'operation');
 if(!context||!context.factors.length)throw Error('Actual operation context required');
 // Native pressure, stability, strain, bodily load and resistance already
 // belong to the source owner. Do not count these again as generic context.
 const external=new Set(['visibility','information-quality','time-pressure']);
 if(context.factors.some(x=>!external.has(x.axis)))throw Error('Context must describe independent external information or time conditions, not duplicate native resistance');
 return derive(base,context).dc;
}
function protocol(details,candidate){
 return candidate&&details?.difficultyContexts!==undefined?{situationalProtocol:1}:{};
}
module.exports=Object.freeze({derive,validate,forActor,witnessed,protocol});
