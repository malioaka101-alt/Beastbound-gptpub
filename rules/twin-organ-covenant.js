'use strict';
// XVII: complementary local mechanical signalling and sensory feedback.
// No free active reserve, damage, remote sensing or invented third organ.
const Q=require('./typed-quantity'),P=require('./congenital-phenotype'),L=require('./lantern-blood');
const MINUTES=2,MAX_WORK=4000n,MIN_WORK=100n,MAX_FEEDBACK=1200n;
const amount=n=>Q.make('impact-work',n);
const prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function eligible(p){return P.twinOrgan(p)&&p.loci.filter(x=>x.expression==='expressed').length===2;}
function budget(meals,start,spent,end=start){return L.budget(meals,start,spent,end);}
function work(x){if(x?.kind!=='impact-work')throw Error('Actual typed organ work required');return Q.validate(x);}
function solve(b,d){
 if(!d||d.mode!=='coupled-contact-signal'||!prose(d.actualOutputOrganObservation)||!prose(d.actualSensorOrganObservation)||
 !prose(d.actualSeparateSpaceAndSharedCirculation)||!prose(d.actualLocalSignalPathObservation)||
 !prose(d.actualFeedbackAndSafeReturnObservation)||d.actualCompatibleTissues!==true||
 d.actualNoRespiratoryOrMovementObstruction!==true||d.actualDirectContact!==true||
 d.noHiddenTargetOrDamageInference!==true)throw Error('Actual two compatible distinct organs, available space and local signal path required');
 const output=work(d.requestedSignalWork),returned=work(d.measuredReturnedWork),interference=work(d.measuredInterferenceWork),
 limit=work(d.measuredSharedFeedbackLimit),local=work(d.measuredLocalNoninjuriousLimit);
 if(output<MIN_WORK||output>MAX_WORK||output>local||returned>output||limit<=0n||limit>MAX_FEEDBACK||interference>MAX_FEEDBACK)
  throw Error('Actual bounded noninjurious signal, return or feedback calibration exceeded');
 // Both organs are funded by the SAME substrate. Receiver and output
 // metabolic demand overlap; no returned signal becomes reserve.
 const sensing=1000n+output/2n,spent=2n*output+sensing,
 feedback=returned+interference,heat=spent-output+returned;
 if(feedback>limit)throw Error('Actual mutual organ feedback exceeds shared safe tolerance');
 if(spent>b.remaining||heat>b.headroom)throw Error('Actual shared metabolic substrate or thermal headroom insufficient');
 const detected=returned>=100n&&returned>interference;
 return {emittedWork:amount(output),returnedWork:amount(returned),externalDissipation:amount(output-returned),
  outputOrganSpent:amount(2n*output),sensorOrganSpent:amount(sensing),substrateSpent:amount(spent),
  additionalHeat:amount(heat),mutualFeedback:amount(feedback),measuredLocalSignalDistinguished:detected,
  noHiddenTargetDetection:true,noReserveCredit:true,minutes:MINUTES};
}
module.exports=Object.freeze({MINUTES,MAX_WORK,MAX_FEEDBACK,eligible,budget,solve});
