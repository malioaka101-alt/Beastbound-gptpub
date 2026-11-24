'use strict';
// D14 candidate Meridian channel increments, in original reference order.
// This pure arithmetic owner consumes ONLY fractions from replayed original
// structural owners in readPlayer; a vector is not a rite, technique, or
// permission to perform an unwitnessed physical feat.
const CHANNELS=Object.freeze(['force','speed','acceleration','latency','impactTolerance','endurance','recovery','processing','sense','senescence']);
const ROWS=Object.freeze([
 [1000,1000,1000,1000000,1000,1000,1000,1000,1000,1000],
 [2000,1250,1500,850000,2000,2000,1300,1100,1200,950],
 [4000,1875,2500,650000,5000,3000,1800,1300,1500,850],
 [12000,3125,5000,500000,20000,5000,2500,1600,2000,750],
 [50000,6250,13750,325000,100000,10000,4000,2200,3000,600],
 [200000,13750,37500,175000,600000,20000,7000,3500,5000,450],
 [1000000,43750,175000,90000,5000000,50000,12000,6000,9000,300],
 [6000000,187500,1000000,35000,50000000,100000,25000,12000,20000,200],
 [50000000,750000,6250000,10000,1000000000,250000,60000,30000,50000,120],
 [500000000,3125000,37500000,3000,100000000000,600000,150000,80000,150000,60],
 [5000000000,12500000,250000000,750,10000000000000,1500000,400000,300000,500000,20],
 [100000000000,50000000,2000000000,150,1000000000000000,5000000,1000000,1000000,2000000,5]
].map(Object.freeze));
const ORIGIN='D14-candidate-meridian-intrinsic-reference-v2';
const quality={success:650,strong:850,exceptional:1000};
function formationFraction(f){
 if(!f||!Object.hasOwn(quality,f.quality)||!Number.isInteger(f.formationStability)||f.formationStability<1||f.formationStability>100)
  throw Error('Original completed individual formation quality required');
 return Math.min(quality[f.quality],f.formationStability*10);
}
function project({foundation,awakening,gates,sea=null,web=null,intent=null,physique=null,domain=null,constitution=null}={}){
 const f={Perfect:1000,Firm:850,Sound:650},a=quality;
 if(!Object.hasOwn(f,foundation)||!Object.hasOwn(a,awakening)||!Array.isArray(gates)||gates.length<1)
  throw Error('Actual earned Foundation, Awakening and ordered Gate anatomy required');
 require('./meridian-shared-original-gates').verifiedGates(gates);
 const grades={Perfect:1000,Sound:850,Flawed:400};
 const bands=[0,1,2].map(i=>Math.floor(gates.slice(i*36,i*36+36).reduce((n,g)=>n+grades[g.quality],0)/36));
 const completed=[sea,web?.formed,intent?.formed,physique?.formed,domain?.formed,constitution?.formed];
 if(completed.some((x,i)=>x&&(gates.length!==108||i>0&&!completed[i-1])))
  throw Error('Original completed structural chronology required');
 let seaFraction=0,webFraction=0;
 if(sea){
  if(![sea.purity,sea.density,sea.profile?.flow,sea.formationStability].every(x=>Number.isInteger(x)&&x>0)||
   sea.purity>6||sea.density>7||sea.formationStability>100)throw Error('Original Sea anatomy and throughflow required');
  seaFraction=Math.min(1000,Math.floor(sea.purity*1000/6),Math.floor(sea.density*1000/7),Math.floor(sea.profile.flow*1000/10),sea.formationStability*10);
 }
 if(web?.formed){
  const c=web.connectedCoverage,limits={extraordinary:8,major:36,minor:72};
  // Keep the existing original Web calibration denominators (8,36,72),
  // not a claim that all route types are physically interchangeable.
  if(!c||Object.keys(limits).some(k=>!Number.isInteger(c[k])||c[k]<0||c[k]>limits[k])||
   !Number.isInteger(web.formed.integrationStability)||web.formed.integrationStability<1||web.formed.integrationStability>100)
   throw Error('Original connected healthy Web coverage required');
  webFraction=Math.min(web.formed.integrationStability*10,Math.floor((9*c.extraordinary+2*c.major+1*c.minor)*1000/216));
 }
 const fractions=[f[foundation],a[awakening],...bands,seaFraction,webFraction,
  ...[intent,physique,domain,constitution].map(x=>x?.formed?formationFraction(x.formed):0)];
 // Integer rational increments, preserving defects from earlier actual
 // structures. For lower-is-better latency, ceiling rounding is conservative.
 const values=CHANNELS.map((k,i)=>{
  let n=BigInt(ROWS[0][i]);
  for(let j=0;j<fractions.length;j++)n+=(BigInt(ROWS[j+1][i])-BigInt(ROWS[j][i]))*BigInt(fractions[j])/1000n;
  if(n<1n||n>BigInt(Number.MAX_SAFE_INTEGER))throw Error('Unsupported exact candidate relative channel');
  return Number(n);
 });
 const latencyPpm=values[3];values[3]=Math.ceil(latencyPpm/1000);
 return {origin:ORIGIN,relativePermille:Object.fromEntries(CHANNELS.map((k,i)=>[k,values[i]])),latencyPpm,
  bandQualityPermille:bands,seaQualityPermille:seaFraction,webQualityPermille:webFraction,
  intentQualityPermille:fractions[7],physiqueQualityPermille:fractions[8],domainQualityPermille:fractions[9],constitutionQualityPermille:fractions[10],
  modelledOnly:true,noMeasuredAbsoluteOrOperationalOutput:true,independentOfCurrentQi:true};
}
module.exports=Object.freeze({ORIGIN,project,formationFraction});
