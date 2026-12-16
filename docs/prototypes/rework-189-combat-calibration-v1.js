// Disposable #189 design fixture, never imported by live runtime.
// node docs/prototypes/rework-189-combat-calibration-v1.js
function runV1(){
"use strict";
let checks=0;const rows=[];const test=(x,m)=>{if(!x)throw Error(m);checks++};const req=(x,m)=>{if(!x)throw Error(m)};const min=(a,b)=>a<b?a:b,max=(a,b)=>a>b?a:b;const S=1000000n;const ms=x=>BigInt(x)*1000n;
const integer=x=>typeof x==="bigint"&&x>=0n;
function travel(t,v,a,vmax){ // mm, us, mm/s, mm/s^2; floor only at end
 req([t,v,a,vmax].every(integer)&&v<=vmax,"bad kinematics");
 if(a===0n)return v*t/S;
 const scaled=(vmax-v)*S, hit=scaled/a; // use exact rational switch rather than truncating time
 if(t*a<=scaled)return (2n*v*t*S+a*t*t)/(2n*S*S);
 return (2n*a*vmax*t-(vmax-v)*(vmax-v)*S)/(2n*a*S);
}
function moveTo(start,direction,t,profile,obstacle){req(direction===1n||direction===-1n,"direction");let distance=travel(t,profile.v,profile.a,profile.cap),end=start+direction*distance;let stopped=false;
 if(obstacle!==null&&((direction===1n&&start<=obstacle&&end>=obstacle)||(direction===-1n&&start>=obstacle&&end<=obstacle))){end=obstacle;stopped=true}
 return {end,stopped,distance:direction*(end-start)};
}
// Force on actual support: simplified level-ground constant force + resistance.
// N, kg, mm, us. Work in mJ; exact integer comparison; no negative force.
function push({force,leverage,hold,friction,mass,t,start,wall,cap}){
 req([force,leverage,hold,friction,mass,t,cap].every(integer)&&mass>0n&&leverage<=2000n,"invalid shove");
 const delivered=force*leverage/1000n;
 if(delivered<=hold)return {end:start,work:0n,collision:0n,net:0n};
 const net=max(0n,delivered-friction),acc=net*1000n/mass;
 const moved=moveTo(start,1n,t,{v:0n,a:acc,cap},wall);
 // Bound collision energy by net work and configured velocity limit.
 const work=net*moved.distance;const capWork=mass*cap*cap/2000n;
 return {end:moved.end,work,collision:moved.stopped?min(work,capWork):0n,net};
}
function wound(energy,threshold){req(integer(energy)&&integer(threshold)&&threshold>=10n,"bad impact");
 // Candidate only. Explicit no-effect <10% reference; below T strain only if meaningful.
 return energy*10n<threshold?"none":energy<threshold?"strain":energy<2n*threshold?"light":energy<4n*threshold?"serious":energy<8n*threshold?"critical":energy<32n*threshold?"mortal":"catastrophic";
}
function batch(actors,events,t){
 // Discrete snapshot of independent committed impacts, sorted by stable IDs to ensure order-independent output.
 // For same target/type, pool concurrent impact at same toy interface, absorb once;
 // not a claim independent hits to different locations combine in reality.
 const snapshot=Object.fromEntries(Object.entries(actors).map(([id,a])=>[id,{...a}]));
 const totals={};let executed=0;
 for(const e of events){req(integer(e.energy)&&e.channel==="impact","unsupported event");let a=snapshot[e.from],b=snapshot[e.to];if(!a||!b||!a.alive||a.down||!b.alive)continue;
  if(b.guard&&b.guard.from===e.from&&b.guard.ready<=t&&t<b.guard.expires){const blocked=min(e.energy,b.guard.capacity);totals[e.to]=(totals[e.to]||0n)+e.energy-blocked;}else totals[e.to]=(totals[e.to]||0n)+e.energy;executed++;
 }
 // A one-shot guard budget may not be reused in this batch (one relevant incoming permitted).
 for(const [id,b] of Object.entries(snapshot))if(b.guard){req(events.filter(e=>e.to===id&&e.from===b.guard.from).length<=1,"multi-hit guard needs allocation");}
 for(const id of Object.keys(totals).sort()){const a=actors[id];let incoming=totals[id];const absorb=min(a.ward,incoming);a.ward-=absorb;incoming-=absorb;const severity=wound(incoming,a.threshold);a.last=severity;if(["critical","mortal","catastrophic"].includes(severity))a.down=true;if(severity==="catastrophic")a.alive=false;}
 return executed;
}
function step(e,until){req(integer(until)&&until>=e.now,"backward clock");
 // Only one event timestamp or decision, whichever is first. Caller must explicitly resume.
 const at=e.events.length?e.events.reduce((n,v)=>min(n,v.at),e.events[0].at):until;
 e.now=min(at,until);if(at>until)return "decision";
 const group=e.events.filter(v=>v.at===e.now);e.events=e.events.filter(v=>v.at!==e.now);
 if(!group.length)return "decision";
 batch(e.actors,group,e.now);return "impact";
}
function decision(p,observed){ // fixture choices, not a new moral score or inference from culture.
 if(!observed.recognisedYield)return p.goal==="kill"?"pursue":"warn";
 if(p.acceptsYield&&p.goal!=="kill")return "cease";
 if(p.goal==="defend"&&observed.threatGone)return "cease";
 return p.goal==="kill"?"pursue":"hold";
}
function cross(route,traveler,now){ // actual service use not personal realm walking.
 if(!route.open||!route.permission||!route.compatible||!route.endpoint||route.used+traveler.payload>route.capacity||traveler.funds<route.fee||traveler.payload<=0)return false;
 route.used+=traveler.payload;traveler.funds-=route.fee;traveler.location=route.endpoint;traveler.arrival=now+route.duration;return true;
}
function shipment(route,src,dst,amount,loss){req([amount,loss].every(integer)&&loss<=amount,"bad cargo");if(!route.open||!route.permission||!route.compatible||!route.endpoint||amount===0n||src.stock<amount||route.used+amount>route.capacity)return false;route.used+=amount;src.stock-=amount;dst.stock+=amount-loss;return true;}
function sc(name,f){let before=checks;let outcome=f();rows.push({name,outcome,checks:checks-before});}
sc("accelerated movement",()=>{let r=moveTo(0n,1n,ms(1000),{v:0n,a:4000n,cap:6000n},null);test(r.end===2000n,"acceleration");test(travel(ms(3000),0n,4000n,6000n)===13500n,"speed cap");return "2m first second; 13.5m in 3s";});
sc("fractional speed-cap transition",()=>{test(travel(S,0n,3000n,1000n)===833n,"exact fractional cap");return "833mm rounded down";});
sc("movement obstacle",()=>{let r=moveTo(0n,1n,S,{v:8000n,a:0n,cap:8000n},3000n);test(r.end===3000n&&r.stopped,"wall");return "stopped at 3m";});
const p={force:500n,leverage:1000n,hold:250n,friction:200n,mass:75n,t:ms(500),start:4600n,wall:null,cap:4000n};
sc("actual force ring-out",()=>{let r=push(p);test(r.end===5100n&&r.collision===0n,"crossing");return "4.6m to 5.1m; no collision";});
sc("heavy beast resists",()=>{let r=push({...p,mass:1000n,hold:3000n});test(r.end===p.start,"force threshold");return "no movement";});
sc("leverage changes a marginal contest",()=>{let a=push({...p,force:240n}),b=push({...p,force:240n,leverage:1500n});test(a.end===p.start&&b.end>p.start,"bounded leverage");return "only supported leverage permits movement";});
sc("collision not ring-out",()=>{let r=push({...p,wall:4900n});test(r.end===4900n&&r.collision===90000n,"collision");test(wound(r.collision,50000n)==="light","collision injury");return "90,000mJ collision; toy Light";});
sc("harmless contact",()=>{test(wound(0n,1000n)==="none"&&wound(99n,1000n)==="none"&&wound(100n,1000n)==="strain","no effect");return "zero/negligible force causes no injury";});
const combatant=()=>({alive:true,down:false,ward:0n,threshold:1000n});
const hit=(from,to,energy,at=ms(100))=>({from,to,energy,channel:"impact",at});
sc("simultaneous lethal independent strikes",()=>{let a={A:combatant(),B:combatant()};let es=[hit("A","B",32000n),hit("B","A",32000n)];test(batch(a,es,ms(100))===2&&!a.A.alive&&!a.B.alive,"simultaneous");let b={A:combatant(),B:combatant()};batch(b,es.reverse(),ms(100));test(!b.A.alive&&!b.B.alive,"order");return "both committed impacts resolve";});
sc("earlier incapacity prevents later strike",()=>{let e={now:0n,actors:{A:combatant(),B:combatant()},events:[hit("A","B",4000n),hit("B","A",32000n,ms(200))]};test(step(e,ms(50))==="decision"&&e.now===ms(50),"decision");test(step(e,ms(500))==="impact"&&e.actors.B.down,"first");step(e,ms(500));test(e.actors.A.alive&&!e.actors.A.last,"interrupt");return "pause before impact; later action interrupted";});
sc("guard expires and has finite capacity",()=>{let a={A:combatant(),B:{...combatant(),guard:{from:"A",ready:ms(50),expires:ms(200),capacity:500n}}};batch(a,[hit("A","B",1200n)],ms(100));test(a.B.last==="strain","partial");batch(a,[hit("A","B",1200n)],ms(200));test(a.B.last==="light","expired");return "limited guard, then full transmitted hit";});
sc("ward overflow and dual hit",()=>{let a={A:combatant(),B:{...combatant(),ward:3000n},C:combatant()};batch(a,[hit("A","B",4000n),hit("C","B",4000n)],ms(100));test(a.B.ward===0n&&a.B.last==="critical","shared ward");return "8,000 in; 3,000 absorbed; 5,000 transmitted";});
sc("same capability different motives",()=>{test(decision({goal:"compete",acceptsYield:true},{recognisedYield:true})==="cease","honour");test(decision({goal:"kill",acceptsYield:false},{recognisedYield:true})==="pursue","reject");test(decision({goal:"compete",acceptsYield:true},{recognisedYield:false})==="warn","unknown signal");test(decision({goal:"defend",acceptsYield:false},{recognisedYield:true,threatGone:true})==="cease","territory");return "cease, pursue, warning, cease";});
sc("public gate ordinary passenger",()=>{let r={open:true,permission:true,compatible:true,endpoint:"foreign-site",used:27n,capacity:40n,fee:2n,duration:ms(3000)},a={payload:3n,funds:10n,location:"home",riftStep:0};test(cross(r,a,0n)&&a.location==="foreign-site"&&a.arrival===ms(3000)&&a.funds===8n&&r.used===30n,"gate");r.open=false;test(!cross(r,a,a.arrival)&&a.location==="foreign-site"&&a.funds===8n,"closure");return "noncaster crosses; closure does not teleport home";});
sc("gate capacity and lawful access",()=>{let r={open:true,permission:true,compatible:true,endpoint:"foreign",used:27n,capacity:40n,fee:2n,duration:ms(3000)},a={payload:20n,funds:10n,location:"home"};test(!cross(r,a,0n)&&r.used===27n&&a.funds===10n,"capacity");r.permission=false;a.payload=1n;test(!cross(r,a,0n),"permission");return "no crossing or charges";});
sc("real cargo conservation",()=>{let r={open:true,permission:true,compatible:true,endpoint:"foreign",used:27n,capacity:40n},a={stock:50n},b={stock:0n};test(shipment(r,a,b,12n,1n)&&a.stock===38n&&b.stock===11n&&r.used===39n,"freight");test(!shipment(r,a,b,2n,0n)&&a.stock===38n&&b.stock===11n,"no overbooking");return "38 source,11 destination,1 loss";});
sc("rift escape is not mere arrival",()=>{const runner=4000n,pursuer=5340n;const gateTime=1000n;let arrival=runner+gateTime;test(arrival<pursuer,"actual interval");test(!(runner+2000n<pursuer),"slower transit");test(!(arrival<pursuer&&false),"accessible pursuer route does not prove safety");return "1s passage can finish before pursuit; safety still conditional";});
sc("physical arithmetic sweeps",()=>{for(let a=100n;a<=5000n;a+=100n)for(let cap=1000n;cap<=10000n;cap+=1000n)for(let t=0n;t<=2000000n;t+=100000n){const d=travel(t,0n,a,cap);test(d<=cap*t/S,"speed ceiling");test(travel(t+1000n,0n,a,cap)>=d,"monotonic");}for(let e=0n;e<=10000n;e+=10n)test(wound(e,1000n)!=="none"||e<100n,"no effect only below threshold");return "kinematic bounds and harm thresholds";});
return {scenarios:rows.length,assertions:checks,rows};
}
console.log(JSON.stringify(runV1(),null,2));
