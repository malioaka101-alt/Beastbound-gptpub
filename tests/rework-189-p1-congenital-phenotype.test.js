'use strict';
// Exact owner-bound genotype + fixed phenotype; isolated candidate effects
// only. Not a completed live battle, training rite or physical projection.
const A=require('node:assert/strict'),Crypto=require('node:crypto'),G=require('../rules/grouped-potential'),
 C=require('../rules/congenital-origins'),P=require('../rules/congenital-phenotype'),Q=require('../rules/typed-quantity'),
 N=require('../scripts/new-campaign'),Character=require('../rules/character'),E=require('../engine');
function make(i){
 const identity={seed:189,actorId:'fixture:congenital:'+i,originHash:Crypto.createHash('sha256').update('origin:'+i).digest('hex')};
 const grouped=G.founder(identity),origin=C.founder(identity,grouped);
 return P.founder(identity,grouped,origin);
}
const iron=make(401),dormantIron=make(106),facet=make(11225),dormantFacet=make(4552),silent=make(16391),ordinary=make(0);
for(const [p,id,expression] of [[iron,'iron-reed-tendons','expressed'],[dormantIron,'iron-reed-tendons','dormant'],
 [facet,'facet-sight-membrane','expressed'],[dormantFacet,'facet-sight-membrane','dormant'],[silent,'silent-furnace-physique','expressed']]){
 A.equal(p.loci.find(x=>x.templateId===id).expression,expression);
 A.equal(Object.hasOwn(p,'techniques'),false);A.equal(Object.hasOwn(p,'rank'),false);
}
A.deepEqual(make(401),iron);
const work=Q.make('impact-work',1000000n),supportWork=Q.make('impact-work',200000n);
const impact={work,supportWork,loading:'aligned-tension'};
let r=P.tendonCapture(iron,impact);
A.equal(r.absorbed.value,'200000');A.equal(r.residual.value,'800000');
A.equal(Q.add(r.absorbed,r.residual).value,work.value);
A.equal(P.tendonCapture(iron,{...impact,loading:'cut'}).absorbed.value,'0');
A.equal(P.tendonCapture(iron,{...impact,loading:'crushing'}).absorbed.value,'0');
A.equal(P.tendonCapture(iron,{...impact,tissue:500,alignment:500}).absorbed.value,'87500');
A.equal(P.tendonCapture(dormantIron,impact).absorbed.value,'0');
A.equal(P.tendonCapture(ordinary,impact).residual.value,'1000000');
A.throws(()=>P.tendonCapture(iron,{...impact,work:Q.make('force',1n)}),/Incompatible physical input/);
const sig={distance:Q.make('distance',2500n),signal:500,interference:100,occluded:false};
A.equal(P.manaBoundary(facet,sig).detected,true);
A.equal(P.manaBoundary(dormantFacet,sig).detected,false);
A.equal(P.manaBoundary(facet,{...sig,occluded:true}).detected,false);
A.equal(P.manaBoundary(facet,{...sig,distance:Q.make('distance',3001n)}).detected,false);
A.equal(P.manaBoundary(facet,{...sig,interference:500}).detected,false);
A.equal(P.manaBoundary(facet,{...sig,signal:1000,interference:700}).overload,true);
A.equal(P.manaBoundary(facet,{...sig,tissue:0}).detected,false);
for(const k of ['ordinary-external-qi','ordinary-external-mana']){
 A.equal(P.externalConduit(silent,k).allowed,false);A.equal(P.externalConduit(ordinary,k).allowed,true);
}
A.throws(()=>P.externalConduit(silent,'all-magic'),/Specific ordinary external conduit/);
const force={baseline:Q.make('force',400n)};
A.equal(P.metabolicForce(silent,force).force.value,'800');
A.equal(P.metabolicForce(silent,{...force,nutrition:500,tissue:500,thermalHeadroom:500}).force.value,'450');
A.equal(P.metabolicForce(silent,{...force,nutrition:0}).force.value,'400');
A.equal(P.metabolicForce(ordinary,force).extra.value,'0');
A.throws(()=>P.metabolicForce(silent,{...force,nutrition:1001}),/Invalid nutrition/);
// Fixed independent golden founding identity; never select a player's actual
// origin by searching seeds or permit a request to change their identity.
const options={seed:912433101,slug:'rework_silent_8175',mode:'guided',homeRegion:'morrowfen_basin',age:10};
const s=N.createIsolatedCandidate(options).state,old=N.create(options).state;
const p=Character.candidatePhenotype(s);
A.equal(p.loci.find(l=>l.templateId==='silent-furnace-physique').expression,'expressed');
A.equal(s.player.capabilityProfile.congenitalOrigin.incidence,'singular');
A.deepEqual(s.player.attributes,old.player.attributes);
A.equal(s.rngState,old.rngState);A.equal(s.world.minutes,old.world.minutes);
A.equal(Object.hasOwn(Character.publicStatus(s),'congenitalPhenotype'),false);
const before=JSON.stringify(s);
A.throws(()=>require('../rules/arcane-spark').attackProfile(s,'arcane_spark'),/lacks the ordinary external Mana conduit/);
A.throws(()=>require('../rules/meridian-qi-strike').attackProfile(s,'meridian_qi_strike'),/lacks the ordinary external Qi conduit/);
A.equal(JSON.stringify(s),before);
const changed=structuredClone(s);changed.player.capabilityProfile.congenitalPhenotype.loci.find(l=>l.templateId==='silent-furnace-physique').expression='dormant';
A.throws(()=>Character.candidatePhenotype(changed),/phenotype is not verified/);
A.equal(Object.hasOwn(old.player.capabilityProfile,'congenitalPhenotype'),false);
A.throws(()=>E.exportGame(s),/Unsupported mechanics version/);
console.log('P1 congenital phenotype PASS: fixed expression and dormancy, typed directional absorption, bounded available signal, metabolic force and original learned attack profile restrictions; isolated only');
