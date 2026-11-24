'use strict';
// Pure historical evidence view. Call only after original owner replay.
// No parallel stage counter, no bonus or technique inferred from names.
const end=q=>q.startMinute+q.actualMinutes,done=(r,m)=>r&&Number.isSafeInteger(end(r.source))&&end(r.source)<=m;
function at(p,minute){
 const out=[],g=p.originalMeridianGates,sea=p.originalMeridianSea,web=p.originalMeridianWeb,adv=p.originalMeridianAdvanced;
 const gates=g?.gates||[],rows=gates.map(x=>g.sessions.find(r=>r.seal===x.sourceHash));
 const all=gates.length===108&&rows.every((r,i)=>done(r,minute)&&r.source.gateOpened===true&&r.source.gateNumber===i+1&&r.source.openedQuality===gates[i].quality);
 const pressure=all&&sea?.attempts.find(r=>done(r,minute)&&r.source.accepted&&r.source.check?.success&&r.source.originalStageThreeGateHash===gates.at(-1).sourceHash&&r.source.qiSpent===8&&r.source.stabilityAfter>=70);
 if(pressure)out.push({name:'Gate-Weave Consolidation',after:3,completedMinute:end(pressure.source),sourceSeals:[...rows.map(r=>r.seal),pressure.seal],scope:{openedGates:108,transitionGates:[36,72,108],flow:pressure.source.energyBefore.flow,stability:pressure.source.stabilityAfter},noAdditionalBonus:true});
 const w=web?.sessions.find(r=>done(r,minute)&&r.source.formed&&r.source.check?.success&&r.source.candidateCircuit);
 if(w)out.push({name:'Living Circulation Synthesis',after:5,completedMinute:end(w.source),sourceSeals:[...w.source.candidateCircuit.legs.flatMap(x=>[x.mapSeal,x.workSeal]),w.seal],scope:structuredClone(w.source.candidateCircuit),noAdditionalBonus:true});
 const x=adv?.achieved?.[7]?.resonance;
 if(x&&x.completedMinute<=minute){const q=adv.sessions.find(r=>r.seal===x.sourceSeal);if(done(q,minute)&&q.source.action==='resonance'&&q.source.check?.success)out.push({name:'Constitutional Resonance',after:7,completedMinute:x.completedMinute,sourceSeals:[x.physiqueSeal,x.sourceSeal],scope:structuredClone(x),noAdditionalBonus:true});}
 return out;
}
module.exports=Object.freeze({at});
