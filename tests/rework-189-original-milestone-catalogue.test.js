'use strict';
// Coverage guard only, never proof of playable milestone advancement.
function verifyCatalogue(M){
"use strict";
const expected={
profession:[[1,"Independent Foundations"],[3,"Applied Judgement"],[4,"Integrated Masterwork"]],
specialist:[[2,"School Technique Integration"],[4,"Independent Method Synthesis"],[5,"Original Discipline Architecture"]],
meridian:[[3,"Gate-Weave Consolidation"],[5,"Living Circulation Synthesis"],[7,"Constitutional Resonance"]],
arcane:[[3,"Circle-Lattice Stabilisation"],[5,"Field-Matrix Coherence"],[7,"Astral Circuit Synthesis"]],
soul:[[2,"Spirit-Thread Tempering"],[4,"Inner Pattern Consolidation"],[5,"Sanctuary Resonance Integration"]],
body:[[2,"Marrow-Tissue Harmonisation"],[4,"Sense-Organ Integration"],[5,"Blood-Essence Consolidation"]],
rift:[[3,"Anchored Fold Stabilisation"],[5,"Boundary-Space Integration"],[6,"Realm-Pressure Harmonisation"]],
origin:[[2,"Lineage Acceptance Trials"],[4,"Trait-Pattern Consolidation"],[6,"Ancestral Expression Synthesis"]],
evolution:[[2,"Awakened Constitution Stabilisation"],[4,"Transformed Form Integration"],[5,"Ascendant Adaptation Synthesis"]],
sync:[[3,"Reciprocal Pattern Alignment"],[6,"Paired Manifestation Refinement"],[8,"Shared Evolution Readiness"]],
beastIndividual:[[3,"Lineage Expression Study"],[5,"Adaptive Potential Study"],[7,"Evolutionary Stability Study"]],
item:[[3,"Material Stability Verification"],[5,"Operational Endurance Verification"],[7,"Exceptional Quality Verification"]]
};
let n=0;const ok=(x,m)=>{if(!x)throw Error(m);n++};
for(const [path,rows] of Object.entries(expected)){
 ok(Array.isArray(M.BRIDGES[path])&&M.BRIDGES[path].length===3,"missing intermediate stages "+path);
 for(const [index,[after,name]] of rows.entries()){const row=M.BRIDGES[path][index];ok(row.after===after&&row.name===name,"changed or omitted bridge "+path+" "+name)}
}
const degrees=["Not established","Awareness","Reliable basics","Repeatability","Applied fluency","Stabilised practice","Adaptation","Integrated control","Independent innovation","Peak mastery"];
ok(degrees.every((v,i)=>M.DEGREES[i]===v),"mastery degree missing/reordered");
return n;
}
const M=require('../rules/mastery-lifepath');
console.log('Original intermediate milestone catalogue: '+verifyCatalogue(M)+' checks');
