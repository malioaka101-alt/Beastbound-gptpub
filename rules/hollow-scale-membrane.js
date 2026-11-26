'use strict';
// Prospective XV. One supported noncombat external thermal transfer
// with complete opening, exposure and return. No universal heat model.
const Q=require('./typed-quantity'),P=require('./congenital-phenotype');
const MAX_LOCAL=20000n,MIN_LOCAL=1000n,MINUTES=3,STAMINA=2;
const q=n=>Q.make('impact-work',n),prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function eligible(p){return P.hollowScale(p)&&p.loci.filter(x=>x.expression==='expressed').length===1;}
function heat(x){if(x?.kind!=='impact-work')throw Error('Actual typed thermal energy required');return Q.validate(x);}
function solve(d,headroom){
 if(!d||d.mode!=='external-conductive-heat'||d.region!=='forearm-local-patch'||
  d.actualLivingScaleInterface!==true||d.actualSupportedOpening!==true||d.actualCompleteReversion!==true||
  d.actualCompatibleFlexAndRespiration!==true||d.noOtherBodyOrMaterialAffectedWithoutSupport!==true||
  !prose(d.actualSourceAndContactObservation)||!prose(d.actualLocalToleranceObservation)||
  !prose(d.actualSinkAndReturnObservation)||!prose(d.actualResidualBodyHeatObservation))
  throw Error('Actual compatible local scale opening, conductive contact, sink and complete reversion required');
 const incoming=heat(d.incomingHeat),material=heat(d.measuredMembraneTolerance),bodyLimit=heat(d.measuredResidualBodyLimit),sink=heat(d.measuredExternalSinkCapacity);
 if(incoming<MIN_LOCAL||incoming>MAX_LOCAL||incoming>material)
  throw Error('Actual finite membrane thermal range or material tolerance exceeded');
 // At most half of supported incident heat is temporarily retained in
 // the scale, then transferred to a real external sink on reversion.
 // Untransferred incident energy and the paid return heat enter the
 // existing additional body heat account; none becomes usable Qi/Mana.
 const retained=incoming/2n;
 if(sink<retained)throw Error('Actual complete reversion needs sufficient external heat sink');
 const residual=incoming-retained,returnHeat=1000n,body=residual+returnHeat;
 if(body>bodyLimit||body>headroom)throw Error('Actual residual tissue tolerance or thermal headroom insufficient');
 return {incomingHeat:q(incoming),temporarilyRetained:q(retained),transferredToExternalSink:q(retained),
  residualIncidentHeat:q(residual),reversionHeat:q(returnHeat),additionalHeat:q(body),
  finalRetainedHeat:q(0n),staminaSpent:STAMINA,minutes:MINUTES,
  finalMicrostructure:'resting',noEnergyRecoveryOrPassiveImmunity:true};
}
module.exports=Object.freeze({MAX_LOCAL,MIN_LOCAL,MINUTES,STAMINA,eligible,solve});
