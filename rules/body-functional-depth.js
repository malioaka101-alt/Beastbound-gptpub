'use strict';
// Candidate whole-body trials: original checks, costs and biological damage
// still belong to Living Physiques. Paired actual load and recovery evidence
// replace interchangeable six-point readiness. No extra reserve or trait.
const SPEC=Object.freeze({
 5:{load:'circulatoryTransport',recovery:'metabolicRecovery',scope:'circulationId'},
 6:{load:'environmentalResponse',recovery:'safeReversion',scope:'environmentId'},
 7:{load:'combinedBranchResponse',recovery:'maintenanceRecovery',scope:'constitutionId'}
});
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),id=x=>typeof x==='string'&&/^[a-z][a-z0-9_-]{2,75}$/.test(x),text=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function scope(c,d){const sp=SPEC[c],x=d?.physiologyScope;if(!sp||!x||Object.keys(x).sort().join('|')!==[sp.scope,'tissueId'].sort().join('|')||!id(x[sp.scope])||!id(x.tissueId))return null;return {[sp.scope]:x[sp.scope],tissueId:x.tissueId};}
function initial(c,d){return {scope:scope(c,d),load:null,recovery:null};}
const ready=r=>!!r?.load&&!!r?.recovery;
function valid(c,k,d,r,minutes){
 const sp=SPEC[c],x=scope(c,d);
 if(!sp)return false;
 if(!['map','work','form'].includes(k))return true;
 if(!x||d.noUnownedEnergyOrSpeciesChange!==true)return false;
 if(k==='map')return true;
 if(!r||!eq(x,r.scope))return false;
 if(k==='form')return ready(r)&&text(d.combinedLoadRecoveryCountertest);
 const trial=r.load?sp.recovery:sp.load;
 return !ready(r)&&d.biologicalTrial===trial&&text(d.actualLoadResponse)&&text(d.recoveryLimit)&&
 Number.isSafeInteger(d.observedLoadMinutes)&&d.observedLoadMinutes>=1&&d.observedLoadMinutes<=minutes&&
 (!r.load?d.extendedRecoveryObservation===undefined:
  d.observedLoadMinutes<=r.load.observedLoadMinutes?d.extendedRecoveryObservation===undefined:
  text(d.extendedRecoveryObservation)&&text(d.actualRestorationCountertest));
}
function response(c,r,d,check,score,correct){
 const phase=r.load?'recovery':'load',previous=1000,quality=({success:600,strong:850,exceptional:1000})[check.degree]||0;
 // Aptitude increases measured adaptation quality, not the length of the
 // elapsed observation. A failure cannot establish either trial.
 const adaptation=check.success?Math.min(1000,quality+correct(previous-quality,score,quality,1000,1000)):0;
 return {phase,operation:SPEC[c][phase],scope:structuredClone(r.scope),observedLoadMinutes:d.observedLoadMinutes,adaptationPermille:adaptation,complete:check.success===true,noNewEnergy:true,...(phase==='recovery'&&d.extendedRecoveryObservation!==undefined?{extendedRecovery:{loadMinutes:r.load.observedLoadMinutes,recoveryMinutes:d.observedLoadMinutes,observedRecovery:d.extendedRecoveryObservation,restorationCountertest:d.actualRestorationCountertest}}:{})};
}
function apply(r,d){if(d.complete)r[d.phase]=structuredClone(d);return (r.load?3:0)+(r.recovery?3:0);}
const end=q=>(q.startMinute??q.minute)+q.actualMinutes;
function intermediates(p,minute,maxCycle=7){
 const out=[],done=x=>x&&Number.isSafeInteger(end(x.source))&&end(x.source)<=minute;
 const bone=p.originalBodyCycleTwo,organ=p.originalBodyOrganCycleThree;
 const b=bone?.sessions?.find(x=>x.seal===bone.originalCycleTwoSourceHash&&done(x)&&x.source.completedAfter&&x.source.check?.success);
 const reset=b&&bone.sessions.findLast(x=>done(x)&&x.source.target==='cycle2-rite'&&x.source.accepted&&x.source.check?.success===false&&end(x.source)<=end(b.source));
 const methods=b&&['bone','marrow'].map(k=>bone.sessions.find(x=>done(x)&&x.source.method===k&&x.source.accepted&&x.source.check?.success&&end(x.source)<=b.source.startMinute&&(!reset||x.source.startMinute>=end(reset.source))));
 const o=b&&organ?.sessions?.find(x=>done(x)&&x.source.originalCycleTwoSourceHash===b?.seal&&x.source.startMinute>=end(b.source)&&x.source.integratedAfter&&x.source.check?.success&&x.source.accepted&&['heart','lungs','liver','kidneys'].every(k=>x.source.organsAfter?.[k]>=2));
 if(b&&methods.every(Boolean)&&o)out.push({name:'Marrow-Tissue Harmonisation',after:2,completedMinute:end(o.source),sourceSeals:[...methods.map(x=>x.seal),b.seal,o.seal],scope:{boneMarrowMethods:['bone','marrow'],organSupport:structuredClone(o.source.organsAfter)},noAdditionalCapacity:true});
 if(maxCycle<4)return out;
 const n=p.originalBodyNerveSenseFour;
 const nf=n?.sessions?.find(x=>done(x)&&x.source.kind==='form'&&x.source.check?.success&&x.source.after?.integrated&&x.source.after.completed);
 const np=nf&&n.sessions.find(x=>done(x)&&x.source.kind==='practice'&&x.source.check?.success&&x.source.after?.integrated&&end(x.source)<=nf.source.minute);
 const root=organ?.sessions?.find(x=>x.seal===nf?.source.organSourceHash&&done(x)&&x.source.completedAfter&&x.source.integratedAfter&&x.source.check?.success);
 if(nf&&np&&root&&Object.values(nf.source.after.progress).every(x=>x===2))out.push({name:'Sense-Organ Integration',after:4,completedMinute:end(nf.source),sourceSeals:[root.seal,np.seal,nf.seal],scope:{regions:Object.keys(nf.source.after.progress),organSupport:structuredClone(root.source.organsAfter)},noFreeReaction:true});
 if(maxCycle<5)return out;
 const rows=p.originalBodyLivingPhysiques?.sessions||[],form=rows.find(x=>done(x)&&x.source.cycle===5&&x.source.kind==='form'&&x.source.check?.success&&ready(x.source.after?.physiology));
 if(form){const work=rows.filter(x=>done(x)&&x.source.cycle===5&&x.source.kind==='work'&&x.source.candidateResponse?.complete&&end(x.source)<=form.source.minute);
 if(eq(work.map(x=>x.source.candidateResponse.phase),['load','recovery']))out.push({name:'Blood-Essence Consolidation',after:5,completedMinute:end(form.source),sourceSeals:[...work.map(x=>x.seal),form.seal],scope:structuredClone(form.source.after.physiology),noNewEnergy:true});}
 return out;
}
module.exports=Object.freeze({SPEC,scope,initial,ready,valid,response,apply,intermediates});
