'use strict';
// Shared native pair-contact proof. The existing player and independent
// pair owners remain the only decision, time, resource and outcome owners.
const Crypto=require('node:crypto'),E=require('../engine'),P=require('./congenital-phenotype');
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function prepare({phenotype,witness,minute,target,beastId,threadSeal,priorRows=[],pairSeal=null,contractReceipt=null}){
 const d=witness?.details?.mirrorThread;
 if(d===undefined)return null;
 if(!P.mirrorThread(phenotype)||!hex(phenotype.seal)||!hex(threadSeal)||!Number.isSafeInteger(minute)||
  !Number.isSafeInteger(target)||target<3||target>10||typeof beastId!=='string'||
  witness.type!=='story'||witness.day!==E.day({world:{minutes:minute}})||witness.time!==E.clock({world:{minutes:minute}})||
  witness.details.beastId!==beastId||!d||Object.keys(d).sort().join('|')!==
   'actualInterferenceObservation|actualOwnThreadChange|actualSafeReturn|interference|noOtherIdentityAccess|patternId'||
  typeof d.patternId!=='string'||!/^[a-z][a-z0-9_-]{2,75}$/.test(d.patternId)||
  !['baseline','matched-pattern','unfamiliar-disturbance'].includes(d.interference)||
  !prose(d.actualOwnThreadChange)||!prose(d.actualInterferenceObservation)||!prose(d.actualSafeReturn)||d.noOtherIdentityAccess!==true)
  throw Error('Mirror-Thread requires actual supported self-thread regulation during a fresh permitted resonant pair opportunity');
 const scope={phenotypeSeal:phenotype.seal,threadSeal,beastId,pairSeal,contractReceipt,patternId:d.patternId};
 const previous=priorRows.findLast(row=>{
  const q=row?.source,m=q?.mirrorThread,check=q?.check??q?.checkEvent?.details;
  const completed=q?.approach==='sync'?q.minute+q.law.minutes:q?.minute;
  return !!m&&row.seal===hash(q)&&eq(m.scope,scope)&&m.interference!=='unfamiliar-disturbance'&&
   (q.decision==='accepted'||q.approach==='sync'&&q.humanChoice?.accepted&&q.beastChoice?.outcome==='accepted')&&
   check?.success===true&&Number.isSafeInteger(completed)&&completed<=minute;
 });
 if(d.interference==='matched-pattern'&&!previous)throw Error('Mirror-Thread matched correction requires an earlier successful same-scope contact');
 const contact={scope,interference:d.interference,priorSeal:d.interference==='matched-pattern'?previous.seal:null};
 return {...contact,...P.mirrorThreadControl(phenotype,contact)};
}
function player(s,witness,minute,target,beastId,priorRows){
 if(witness?.details?.mirrorThread===undefined)return null;
 const phenotype=P.playerProfile(s),thread=require('./soul-threading').nativePrefix(s);
 return prepare({phenotype,witness,minute,target,beastId,
  threadSeal:thread?.completedMinute<=minute?thread.seal:null,priorRows});
}
function independent(s,p,q,priorRows){
 if(q.witness?.details?.mirrorThread===undefined)return null;
 const phenotype=P.actorProfile(s,p.actorId),soul=require('./independent-original-bond-contract-law').soulAt(s,p,q.minute),
  row=p.originalSoulThreadTwo?.sessions?.find(r=>r.source.origin===require('./independent-original-soul-thread-two').ORIGIN&&r.source.completedAfter===true);
 return prepare({phenotype,witness:q.witness,minute:q.minute,target:q.approach==='sync'?q.target:null,beastId:q.beastId,
  threadSeal:soul?.phase>=2&&row?row.seal:null,priorRows,pairSeal:q.pairSeal,contractReceipt:q.contractReceipt});
}
module.exports=Object.freeze({prepare,player,independent});
