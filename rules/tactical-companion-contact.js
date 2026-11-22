'use strict';
// Original physical-interposition and genuine three-body contact both
// hurt the same real individual patient through its canonical wound body.
const hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
function find(f,id,{severities=null}={}){
 const rows=f?.tacticalActions?.rows,source=f?.tacticalActions?.initial
  ?.partnerSources?.rows?.find(x=>x.id===id)?.beast;
 if(!Array.isArray(rows)||!source||typeof id!=='string')return null;
 for(let i=rows.length-1;i>=0;i--){
  const row=rows[i],a=row?.source?.result?.partnerAction,
   c=row?.source?.result?.companionCollision,
   model=row?.source?.result?.collision3;
  if(a?.beastId===id&&a.combatantId==='beast:'+id&&
   a.tissueSourceHash===hash(source.combatAssessment?.interceptionTissue)&&
   Array.isArray(a.effect?.wounds)&&
   (!severities||severities.includes(a.effect.result)))
   return {origin:'physical-interposition',patientId:id,effect:a.effect,
    originalActionSeal:row.seal,
    tissueSourceHash:a.tissueSourceHash};
  if(c?.beastId===id&&c.combatantId==='beast:'+id&&
   model?.companionId===id&&
   c.sourceAssessmentHash===hash(source.combatAssessment)&&
   Array.isArray(c.effect?.wounds)&&
   (!severities||severities.includes(c.effect.result)))
   return {origin:'measured-three-body-contact',patientId:id,effect:c.effect,
    originalActionSeal:row.seal,
    tissueSourceHash:hash(source.combatAssessment?.interceptionTissue)};
 }
 return null;
}
module.exports=Object.freeze({find});
