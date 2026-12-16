// #189 D14 disposable candidate calibration, cannot grant actual actor abilities.
// node docs/prototypes/rework-189-physical-projection-v0.js
function runCalibration(){
"use strict";
let assertions=0;const report=[];const check=(x,m)=>{if(!x)throw Error(m);assertions++};const need=(x,m)=>{if(!x)throw Error(m)};const max=(a,b)=>a>b?a:b,min=(a,b)=>a<b?a:b;
const keys=["forceN","speedMmS","accelMmS2","latencyUs","impactMilliJ","enduranceS","recoveryPermille","processingPermille","sensePermille","senescencePermille"];
// Reference adult fixture. Endurance is duration at SAME relative workload, not indefinite max effort.
const base=[400n,8000n,4000n,200000n,1000000n,600n,1000n,1000n,1000n,1000n];
// Rows: force x, speed m/s, acceleration m/s², reaction ms, impact multiple,
// endurance multiple, recovery x1000, processing x1000, sensory x1000, senescence rate x1000.
// All are chosen candidate numbers not original owner grants. Senescence only, not immortality or ageing clock.
const M=[
[1,8,4,200,1,1,1000,1000,1000,1000],
[2,10,6,170,2,2,1300,1100,1200,950],
[4,15,10,130,5,3,1800,1300,1500,850],
[12,25,20,100,20,5,2500,1600,2000,750], // lower 36
[50,50,55,65,100,10,4000,2200,3000,600], // middle 72
[200,110,150,35,600,20,7000,3500,5000,450], // high 108
[1000,350,700,18,5000,50,12000,6000,9000,300],
[6000,1500,4000,7,50000,100,25000,12000,20000,200],
[50000,6000,25000,2,1000000,250,60000,30000,50000,120],
[500000,25000,150000,0.6,100000000,600,150000,80000,150000,60],
[5000000,100000,1000000,0.15,10000000000,1500,400000,300000,500000,20],
[100000000,400000,8000000,0.03,1000000000000,5000,1000000,1000000,2000000,5]];
const A=[
[1,8,4,200,1,1,1000,1000,1000,1000],[2,10,5,170,2,2,1300,1200,1200,950],
[3,13,8,140,4,3,1600,1800,1500,850],[8,20,15,105,12,4,2300,3500,2200,740],
[25,35,30,75,50,7,3500,8000,3500,600],[100,80,90,45,300,14,6000,20000,6000,450],
[500,250,500,20,2000,30,12000,60000,15000,300],[5000,1500,5000,6,50000,80,30000,200000,50000,180],
[100000,15000,100000,1,10000000,220,90000,800000,200000,80],
[10000000,100000,2000000,0.1,10000000000,1000,300000,3000000,1000000,15]];
const Soul=[
[1,8,4,200,1,1,1000,1000,1000,1000],[1.5,9,5,155,1.5,2,1400,1500,2000,930],
[3,13,8,100,4,4,2200,3500,6000,780],[10,25,20,50,20,8,4000,10000,20000,600],
[80,80,100,18,300,20,9000,40000,100000,400],[1000,450,1000,5,10000,70,25000,200000,500000,200],
[30000,4000,40000,0.8,1000000,200,100000,1000000,3000000,70],
[3000000,45000,1000000,0.04,1000000000,1000,500000,6000000,20000000,10]];
const R=[
[1,8,4,200,1,1,1000,1000,1000,1000],[1.25,9,5,155,1.5,1.5,1200,1400,1800,970],
[2,11,7,125,3,2,1500,2000,3500,900],[5,18,18,80,10,4,2300,4000,8000,800],
[20,40,65,40,80,8,4000,10000,20000,650],[100,110,250,15,600,20,8000,30000,50000,500],
[1200,600,2500,4,12000,50,20000,100000,200000,300],
[30000,7000,70000,0.7,1500000,180,70000,400000,1000000,120],
[3000000,150000,3000000,0.06,3000000000,800,300000,2000000,10000000,20]];
// Body I-III systemic; IV, V, VI are independent after III; VII needs all three.
// Branches are full channel envelopes, not multiplicative levels.
const B=[
[1,8,4,200,1,1,1000,1000,1000,1000],
[4,14,10,150,4,3,2000,1200,1400,900],
[18,28,35,100,40,6,4000,1800,2200,780],
[100,75,160,50,500,15,9000,3500,5000,600],
[8000,12000,150000,0.8,100000,100,50000,300000,400000,200], // nerve-sense
[30000,5000,60000,3,300000,300,180000,50000,60000,120], // blood-essence
[50000,9000,100000,1.5,3000000,200,120000,80000,100000,150], // adaptive physique
[1000000000,1000000,50000000,0.01,100000000000000,12000,3000000,2000000,5000000,2]];
function scaled(x,n){return BigInt(Math.round(x*n))}
function row(r){return [scaled(r[0],400),scaled(r[1],1000),scaled(r[2],1000),scaled(r[3],1000),scaled(r[4],1000000),scaled(r[5],600),...r.slice(6).map(x=>BigInt(x))]}
const profiles={meridian:M.map(row),arcane:A.map(row),soul:Soul.map(row),rift:R.map(row),body:B.map(row)};
function combine(...vectors){need(vectors.length&&vectors.every(v=>v.length===keys.length),"vector");return keys.map((_,i)=>vectors.reduce((x,v)=>i===3||i===9?min(x,v[i]):max(x,v[i]),vectors[0][i]))}
function between(a,b,q){need(Number.isInteger(q)&&q>=0&&q<=1000,"physical completion");return a.map((x,i)=>x+(b[i]-x)*BigInt(q)/1000n)}
function stage(system,n){need(Object.hasOwn(profiles,system)&&Number.isInteger(n)&&n>=0&&n<profiles[system].length,"unknown source slot");return profiles[system][n].slice()}
function meridianGates(bands){need(Array.isArray(bands)&&bands.length===3,"three gate bands");
 let out=stage("meridian",2);
 for(let j=0;j<3;j++){let g=bands[j];need(Array.isArray(g)&&g.length<=36&&g.every(v=>["P","S","F"].includes(v)),"actual gate qualities");if(j>0&&g.length)need(bands[j-1].length===36,"lower band incomplete");
 const q=Math.floor(g.reduce((s,v)=>s+({P:1000,S:850,F:400}[v]),0)/36);
 // Take the incremental signed vector from this anatomical band, don't erase prior flaws at band transition.
 let lo=stage("meridian",j+2),hi=stage("meridian",j+3);out=out.map((v,i)=>v+(hi[i]-lo[i])*BigInt(q)/1000n);
 }return out}
function body(cycles){need(Array.isArray(cycles)&&new Set(cycles).size===cycles.length&&cycles.every(c=>Number.isInteger(c)&&c>=1&&c<=7),"unique actual cycles");
 for(let c of cycles){if(c>=2&&c<=3)need(cycles.includes(c-1),"prior foundation");if(c>=4)need([1,2,3].every(x=>cycles.includes(x)),"foundation");if(c===7)need([4,5,6].every(x=>cycles.includes(x)),"integrated branches")}
 return combine(base,...cycles.map(c=>stage("body",c)))}
function condition(v,{force=1000,speed=1000,accel=1000,latency=1000,impact=1000,endurance=1000}={}){
 const factors=[force,speed,accel,latency,impact,endurance];need(factors.every(q=>Number.isInteger(q)&&q>=0&&q<=1000)&&latency>0,"condition");
 return v.map((x,i)=>i===3?(x*1000n+BigInt(latency)-1n)/BigInt(latency):i<6?x*BigInt(factors[i])/1000n:x)}
function reinforce(passive,method,{reserve,flow,seconds,active}){
 need([reserve,flow,seconds].every(x=>typeof x==="bigint"&&x>=0n)&&seconds>0n,"source amounts");
 if(!active||!method)return {vector:passive.slice(),spent:0n};
 need(method.known===true&&method.energyType==="qi"&&method.costPerSecond>0n,"actual fixture route");
 const cost=method.costPerSecond*seconds;
 if(cost>reserve||method.costPerSecond>flow)return {vector:passive.slice(),spent:0n};
 const v=passive.slice();v[0]=v[0]*BigInt(method.forcePermille)/1000n;v[4]=v[4]*BigInt(method.impactPermille)/1000n;return {vector:v,spent:cost};}
function release(method,stock,flow,seconds){need(method.learned&&method.type==="impact"&&[method.cost,method.maxWork,stock,flow,seconds].every(x=>typeof x==="bigint"&&x>=0n)&&method.cost>0n&&seconds>0n,"fixture technique");return method.cost<=stock&&method.cost<=flow*seconds?{work:method.maxWork,spent:method.cost}:{work:0n,spent:0n}}
// Native growth from species-owned actual mature-form and verified local progress; no grade input.
const beast={reedGlider:{juvenile:row([.15,3,3,180,.1,.5,1000,1000,1500,1000]),adult:row([.6,25,20,80,.5,3,1600,1700,4000,700])},stoneBurrower:{juvenile:row([2,3,2,300,10,2,1200,900,2000,1000]),adult:row([100,10,8,200,1000,20,10000,1000,9000,400])}};
function native(id,development){need(Object.hasOwn(beast,id),"species not established");return between(beast[id].juvenile,beast[id].adult,development)}
const asObj=v=>Object.fromEntries(keys.map((k,i)=>[k,v[i].toString()]));
function sc(name,fn){const b=assertions;const result=fn();report.push({name,assertions:assertions-b,result})}
sc("distinct discipline envelopes",()=>{for(let name of ["meridian","arcane","soul","rift"]){let a=profiles[name];for(let j=1;j<a.length;j++)for(let i=0;i<keys.length;i++)check((i===3||i===9)?a[j][i]<=a[j-1][i]:a[j][i]>=a[j-1][i],"monotonic");}return Object.fromEntries(Object.entries(profiles).map(([n,r])=>[n,asObj(r.at(-1))]))});
sc("general physical ascent and distinct specialisation",()=>{for(const p of Object.values(profiles))check(p.at(-1)[0]>base[0]&&p.at(-1)[1]>base[1]&&p.at(-1)[4]>base[4],"broad elevation");let a=stage("arcane",8),b=body([1,2,3,4,5,6]);check(b[3]<a[3]&&b[0]<a[0],"branch advantages not forced overall superiority");check(stage("body",7)[0]>stage("arcane",9)[0],"body apex force");check(stage("soul",7)[7]>stage("arcane",9)[7],"soul processing fixture");return "broad uplift, differing functional strengths"});
sc("real partial Gate anatomy and quality",()=>{let a=meridianGates([Array(36).fill("P"),[],[]]),b=meridianGates([Array(36).fill("F"),[],[]]);check(a[0]>b[0]&&b[0]>base[0],"gate quality");let c=meridianGates([Array(36).fill("F"),Array(36).fill("P"),[]]);check(c[0]<stage("meridian",4)[0],"prior defect retained");let d=meridianGates([Array(36).fill("P"),Array(36).fill("P"),Array(36).fill("P")]);check(d.every((v,i)=>v===stage("meridian",5)[i]),"perfect 108");let fail=false;try{meridianGates([[],["P"],[]])}catch{fail=true}check(fail,"prerequisite");return {perfect36:asObj(a),flawed36:asObj(b),perfect108:asObj(d)}});
sc("Body branches and no duplicate stages",()=>{let a=body([1,2,3,4,5]),b=body([1,2,3,5,4]);check(a.every((v,i)=>v===b[i]),"order");check(body([1,2,3,4])[3]<body([1,2,3,5])[3],"neural");check(body([1,2,3,5])[5]>body([1,2,3,4])[5],"endurance");let fail=false;try{body([1,2,3,4,7])}catch{fail=true}check(fail,"VII cannot form");return "valid independent IV/V/VI, VII actual integrated"});
sc("zero reserve not zero physical capability",()=>{let p=stage("meridian",9),m={known:true,energyType:"qi",costPerSecond:3n,forcePermille:1800,impactPermille:1500};let z=reinforce(p,m,{reserve:0n,flow:5n,seconds:2n,active:true}),a=reinforce(p,m,{reserve:10n,flow:5n,seconds:2n,active:true}),blocked=reinforce(p,m,{reserve:100n,flow:2n,seconds:2n,active:true});check(z.vector.every((v,i)=>v===p[i])&&z.spent===0n,"empty");check(a.spent===6n&&a.vector[0]>p[0],"paid");check(blocked.spent===0n&&blocked.vector[0]===p[0],"throughput");return {passiveForce:p[0].toString(),reinforcedForce:a.vector[0].toString(),qiSpent:a.spent.toString()}});
sc("injury impacts only relevant channels",()=>{let a=stage("arcane",8),b=condition(a,{speed:400,accel:300,latency:500});check(b[1]===a[1]*4n/10n&&b[3]===2n*a[3]&&b[0]===a[0]&&b[4]===a[4],"functional injury");return "mobility and response impaired; no loss of earned Circle"});
sc("overlapping physiology not rank stacking",()=>{let a=stage("arcane",8),b=stage("meridian",9),c=combine(a,b,a);check(c.every((x,i)=>x===combine(a,b)[i]),"idempotent");check(c[0]===max(a[0],b[0]),"no double stacking");check(c[3]===min(a[3],b[3]),"timing");return "actual stronger overlapping supported channel; complementary benefits require source"});
sc("species-local evolution, not universal grade scaling",()=>{let a=native("reedGlider",1000),b=native("stoneBurrower",1000);check(a[1]>b[1]&&b[0]>a[0]&&b[4]>a[4],"ecological difference");check(native("reedGlider",0)[0]<a[0],"development");return "fast light glider vs slower robust burrower; grade not input"});
sc("planetary work is separate learned effect",()=>{const m={learned:true,type:"impact",cost:1000000n,maxWork:224n*10n**33n};const a=release(m,1000000n,100000n,10n),b=release(m,999999n,100000n,10n),c=release(m,1000000n,99999n,10n);check(a.work===224n*10n**33n&&a.spent===1000000n,"exact typed mJ");check(b.work===0n&&c.work===0n,"budget and flow");return {workMilliJ:a.work.toString(),note:"candidate method fixture, not actual world destruction"}});
sc("partial development and overlap sweep",()=>{for(const a of Object.values(profiles))for(let j=1;j<a.length;j++)for(let q=0;q<=1000;q+=5){let x=between(a[j-1],a[j],q);for(let i=0;i<keys.length;i++)check(x[i]>=min(a[j-1][i],a[j][i])&&x[i]<=max(a[j-1][i],a[j][i]),"bounded interpolation");}for(let n=0;n<=36;n++){const a=meridianGates([Array(n).fill("P"),[],[]]);const b=meridianGates([Array(n).fill("F"),[],[]]);check(a[0]>=b[0]&&b[0]>=stage("meridian",2)[0],"quality bounds");}return "channel bounds and measured gate quality"});
return {scenarioCount:report.length,assertions,report};
}
console.log(JSON.stringify(runCalibration(),null,2));
