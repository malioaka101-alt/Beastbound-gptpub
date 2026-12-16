'use strict';
// Candidate Arcane architectural work is scoped to the actual mapped
// channels and particular geometry, not a shared untyped preparation bar.
// Original owner still resolves every check, decision, resource and strain.
const SPEC=Object.freeze({
 4:{components:{matrixFeedback:3,dynamicReconfiguration:3},scope:'patternId'},
 5:{components:{fieldBoundary:2,ambientCoupling:2,feedbackIsolation:2},scope:'radiusMetres'},
 6:{components:{tissueInterface:2,nerveRouting:2,overloadControl:2},scope:'tissueId'},
 7:{components:{astralLink:2,identityBoundary:2,safeDisconnection:2},scope:'layerId'},
 8:{components:{lawManifestation:3,lawLimit:3},scope:'lawScopeId'},
 9:{components:{networkCoupling:2,feedbackIsolation:2,collapseContainment:2},scope:'networkId'}
});
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const text=x=>typeof x==='string'&&x.trim().length>=24&&x.length<=900;
const id=x=>typeof x==='string'&&/^[a-z][a-z0-9_-]{2,75}$/.test(x);
function scope(stage,d,maxChannels){
 const sp=SPEC[stage],x=d?.architectureScope;
 if(!sp||!x||Object.keys(x).sort().join('|')!==['channels',sp.scope].sort().join('|')||
 !Number.isSafeInteger(x.channels)||x.channels<1||x.channels>maxChannels)return null;
 const v=x[sp.scope];if(sp.scope==='radiusMetres'? !Number.isSafeInteger(v)||v<1:!id(v))return null;
 return {channels:x.channels,[sp.scope]:v};
}
function valid(stage,kind,d,record,maxChannels){
 const sp=SPEC[stage],x=scope(stage,d,maxChannels);
 if(!x)return false;
 if(kind==='map')return true;
 if(!record||!eq(x,record.scope))return false;
 if(kind==='practice')return Object.hasOwn(sp.components,d.architectureComponent)&&
 record.components[d.architectureComponent]<sp.components[d.architectureComponent]&&text(d.componentCountertest);
 if(kind==='repair')return true;
 return kind==='form'&&eq(d.confirmedComponents,Object.keys(sp.components))&&text(d.integrationCountertest);
}
function initial(stage,d,maxChannels){return {scope:scope(stage,d,maxChannels),components:Object.fromEntries(Object.keys(SPEC[stage].components).map(k=>[k,0]))};}
const total=r=>Object.values(r.components).reduce((a,b)=>a+Math.round(b*1000),0)/1000;
function correction(stage,record,d,check,score,response){
 const component=d.architectureComponent,previous=Math.round(record.components[component]*1000);
 const result=response(previous,SPEC[stage].components[component],check,score);
 return {...result,component,scope:structuredClone(record.scope),totalNext:Math.round(total(record)*1000)-previous+result.next};
}
function apply(record,delta){record.components[delta.component]=delta.next/1000;return total(record);}
function aptitude(stage,component){
 if(stage===6&&component!=='overloadControl')return 'tissue';
 if(stage===7&&component==='identityBoundary')return 'soulThread';
 if(stage===8||component==='dynamicReconfiguration'||component==='lawLimit')return 'spellReconstruction';
 return 'concurrentMana';
}
// Evidence only, downstream operations must still resolve their own costs
// and checks. Owner replay establishes exact prior architecture and scope.
function intermediates(p,minute){
 const rows=p.originalArcaneHigherArchitecture?.sessions||[],out=[];
 const done=x=>x.source.minute+x.source.actualMinutes<=minute;
 const matrix=p.originalArcaneMatrix?.sessions?.find(x=>x.source.stageAfter===3&&x.source.accepted&&x.source.startMinute+x.source.actualMinutes<=minute);
 const feedback=rows.find(x=>done(x)&&x.source.stage===4&&x.source.kind==='practice'&&x.source.check?.success&&x.source.candidateResponse?.component==='matrixFeedback'&&x.source.candidateResponse.complete&&x.source.candidateResponse.scope.channels===3);
 if(matrix&&feedback&&feedback.source.predecessor===matrix.seal)out.push({name:'Circle-Lattice Stabilisation',after:3,completedMinute:feedback.source.minute+feedback.source.actualMinutes,sourceSeals:[matrix.seal,feedback.seal],scope:feedback.source.candidateResponse.scope});
 for(const [stage,name,component] of [[5,'Field-Matrix Coherence','feedbackIsolation'],[7,'Astral Circuit Synthesis','safeDisconnection']]){
  const form=rows.find(x=>done(x)&&x.source.stage===stage&&x.source.kind==='form'&&x.source.check?.success&&x.source.after?.architecture);
  if(!form)continue;
  const work=rows.filter(x=>done(x)&&x.source.stage===stage&&x.source.kind==='practice'&&x.source.check?.success&&x.source.minute+x.source.actualMinutes<=form.source.minute&&x.source.candidateResponse?.complete);
  if(work.some(x=>x.source.candidateResponse.component===component)&&Object.keys(SPEC[stage].components).every(k=>work.some(x=>x.source.candidateResponse.component===k)))out.push({name,after:stage,completedMinute:form.source.minute+form.source.actualMinutes,sourceSeals:[...work.map(x=>x.seal),form.seal],scope:structuredClone(form.source.after.architecture.scope)});
 }
 return out;
}
module.exports=Object.freeze({SPEC,scope,valid,initial,total,correction,apply,aptitude,intermediates});
