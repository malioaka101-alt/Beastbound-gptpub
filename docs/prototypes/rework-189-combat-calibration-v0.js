// #189 D11: DISPOSABLE DESIGN HARNESS. Never imported by runtime.
// Run: node docs/prototypes/rework-189-combat-calibration-v0.js
function runPrototype(){
  "use strict";
  // Disposable #189 decision harness. Nothing here is an actual Beastbound actor.
  const report=[];let assertions=0;
  const assert=(v,msg)=>{if(!v)throw Error(msg);assertions++};
  const need=(v,msg)=>{if(!v)throw Error(msg)};
  const max=(a,b)=>a>b?a:b, min=(a,b)=>a<b?a:b;
  const q=x=>{need(typeof x==="bigint"&&x>=0n,"nonnegative exact quantity");return x};
  const typed=(kind,value)=>({kind,value:q(value)});
  function absorb(effect,ward){
    q(effect.value); if(!ward||ward.kind!==effect.kind)return {residual:effect.value,absorbed:0n};
    q(ward.value);const a=min(effect.value,ward.value);ward.value-=a;return {residual:effect.value-a,absorbed:a};
  }
  // Candidate fixture labels only, independent channels; no global power rank.
  const arcane=[
    [1n,8,200,1000n],[2n,10,170,2000n],[3n,13,140,4000n],[8n,20,105,12000n],
    [25n,35,75,50000n],[100n,80,45,300000n],[500n,250,20,2000000n],
    [5000n,1500,6,50000000n],[100000n,15000,1,10000000000n],
    [10000000n,100000,0.1,10000000000000n]
  ];
  // force multiple, configured run speed m/s, reaction ms, localized impact ceiling in toy J-equivalent units.
  // These are NOT empirical biomechanical relations or final v2 state.
  const profile=i=>{
    const [force,speed,latency,tolerance]=arcane[i];
    return {force:force*400n,speed,latencyUs:BigInt(Math.round(latency*1000)),tolerance};
  };
  function actor(id,x,opt={}){
    const {force,speed,latencyUs,tolerance}=opt.profile||profile(0);
    return {id,x,force,speed,latencyUs,tolerance,stamina:opt.stamina??10,mana:opt.mana??0,qi:opt.qi??0,skill:opt.skill??4,defense:opt.defense??14,ward:opt.ward??null,team:opt.team??id,alive:true,down:false,withdrawn:false,grip:null,wounds:[],score:0,busyUntil:0n,reactionUntil:0n,known:opt.known||["strike","push","move","yield"],knowledge:new Set(opt.known||["strike","push","move","yield"])};
  }
  function encounter(actors,rules,opts={}){
    return {actors:Object.fromEntries(actors.map(a=>[a.id,a])),rules,now:0n,queue:[],next:0,end:null,wall:opts.wall??null,edge:opts.edge??500,log:[],rolls:0,events:0,objectiveOwner:opts.objectiveOwner??null};
  }
  const aOf=(e,id)=>{const a=e.actors[id];need(a,"actor missing");return a};
  function finish(e,reason,winner){if(!e.end)e.end={reason,winner,at:e.now.toString()}}
  function enqueue(e,t,action){
    need(typeof t==="bigint"&&t>=e.now,"event backdating");
    e.queue.push({t,seq:e.next++,action});
  }
  function action(e,id,kind,target,start,duration,p={}){
    const a=aOf(e,id);need(!e.end&&a.alive&&!a.down&&!a.withdrawn,"actor unavailable");
    need(a.knowledge.has(kind),"unknown method");
    need(typeof start==="bigint"&&typeof duration==="bigint"&&duration>0n&&start>=e.now&&start>=a.busyUntil&&start>=a.reactionUntil,"action interval unavailable");
    const t=target==null?null:aOf(e,target);
    if(t)need(t!==a,"self-target unsupported");
    const stamina=p.stamina??0,mana=p.mana??0,qi=p.qi??0;
    for(const [k,n] of [["stamina",stamina],["mana",mana],["qi",qi]])need(Number.isSafeInteger(n)&&n>=0&&a[k]>=n,"insufficient "+k);
    // Harness commits now only. No future actions debited before actually started.
    need(start===e.now,"future command requires actual opportunity");
    a.stamina-=stamina;a.mana-=mana;a.qi-=qi;a.busyUntil=start+duration;
    enqueue(e,a.busyUntil,{id,kind,target,p});
  }
  function react(e,id,target,notice,execution,impact){
    const a=aOf(e,id);need(notice>=e.now&&execution>0n,"reaction chronology");
    if(!a.alive||a.down||a.withdrawn||notice<a.busyUntil||notice<a.reactionUntil||notice+a.latencyUs+execution>impact||a.stamina<1)return false;
    a.stamina--;a.reactionUntil=notice+a.latencyUs+execution;
    enqueue(e,a.reactionUntil,{id,kind:"guard",target,p:{}});
    return true;
  }
  function contact(e,a,b,p){
    if(Math.abs(a.x-b.x)>(p.reach??100))return false;
    need(Number.isInteger(p.roll)&&p.roll>=1&&p.roll<=20,"fixture roll required");
    e.rolls++;return p.roll+a.skill>=b.defense;
  }
  // Pure illustrative typed thresholds; mapped wounds only, no legacy owner invoked.
  function harm(a,value,channel){
    q(value);if(value===0n)return "none";
    if(channel!=="impact")return "unsupported"; // no fake universal conversion
    let k=value<a.tolerance?"strain":value<2n*a.tolerance?"light":value<4n*a.tolerance?"serious":value<8n*a.tolerance?"critical":value<32n*a.tolerance?"mortal":"catastrophic";
    if(k==="strain")a.stamina=Math.max(0,a.stamina-1);
    else {a.wounds.push(k);if(k==="critical"||k==="mortal"||k==="catastrophic")a.down=true;if(k==="catastrophic")a.alive=false;}
    return k;
  }
  function resolve(e,ev,signals){
    const {id,kind,target,p}=ev.action,a=aOf(e,id),b=target==null?null:aOf(e,target);
    if(!a.alive||a.down||a.withdrawn){e.log.push("interrupted:"+id);return;}
    e.events++;
    if(kind==="guard"){a.guarding=target;e.log.push("guard:"+id);return;}
    if(kind==="yield"){signals.push({kind:"yield",who:id});return;}
    if(kind==="move"){need(Number.isSafeInteger(p.delta),"movement");const dx=p.delta;
      // declared distance <= actual action time and speed is checked by fixture command.
      a.x+=dx;signals.push({kind:"position",who:id});return;}
    if(kind==="withdraw"){a.withdrawn=true;signals.push({kind:"withdraw",who:id});return;}
    if(kind==="release"){if(a.grip===target)a.grip=null;signals.push({kind:"release",who:id,target});return;}
    if(kind==="pin"){
      if(contact(e,a,b,p)&&a.force>=b.force){a.grip=target;enqueue(e,e.now+BigInt(e.rules.holdUs??3000000),{id,kind:"pin-check",target,p:{}});}
      return;
    }
    if(kind==="pin-check"){if(a.grip===target&&b.alive&&!b.withdrawn&&Math.abs(a.x-b.x)<=100)signals.push({kind:"pin",who:id,target});return;}
    if(kind==="disarm"){if(b.weapon&&contact(e,a,b,p)){b.weapon=false;signals.push({kind:"disarm",who:id,target});}return;}
    if(kind==="push"){
      // displacement is an authored method bound in THIS toy fixture, not inferred from force alone.
      if(!contact(e,a,b,p))return;
      if(a.force+(p.leverage??0n)<b.force)return;
      need(Number.isSafeInteger(p.delta)&&Math.abs(p.delta)<=(p.limit??60),"unsupported displacement");
      const intended=b.x+p.delta;
      b.x=e.wall!==null&&b.x<=e.wall&&intended>e.wall?e.wall:intended;
      if(b.x!==intended)e.log.push("collision:needs real injury adapter");
      signals.push({kind:"position",who:target,by:id});return;
    }
    if(kind==="strike"||kind==="spark"){
      if(!contact(e,a,b,p))return;
      if(b.guarding===id){b.guarding=null;e.log.push("blocked:"+id);return;}
      const effect=p.effect;need(effect&&effect.kind==="impact","unsupported fixture effect channel");
      // Actual technique output ceiling fixture; does NOT derive power from hit margin.
      need(q(effect.value)<=q(p.outputLimit),"output outside method envelope");
      const result=absorb(effect,b.ward);const w=harm(b,result.residual,effect.kind);
      e.log.push({kind:"hit",id,target,absorbed:result.absorbed.toString(),transmitted:result.residual.toString(),wound:w});
      signals.push({kind:"touch",who:id,target});return;
    }
    throw Error("unsupported "+kind);
  }
  function judge(e,signals){
    const r=e.rules;
    if(r.kind==="ring"){
      const out=Object.values(e.actors).filter(a=>Math.abs(a.x)>e.edge);
      if(out.length>1)finish(e,"simultaneous ring-out","draw");
      else if(out.length===1)finish(e,"ring-out",Object.values(e.actors).find(a=>a.id!==out[0].id).team);
    }else if(r.kind==="first-touch"){
      const hits=signals.filter(s=>s.kind==="touch");if(hits.length>1)finish(e,"simultaneous touch","draw");else if(hits.length)finish(e,"first touch",aOf(e,hits[0].who).team);
    }else if(r.kind==="pin"){
      const pin=signals.find(s=>s.kind==="pin");if(pin)finish(e,"held pin",aOf(e,pin.who).team);
    }else if(r.kind==="disarm"){
      const d=signals.find(s=>s.kind==="disarm");if(d)finish(e,"disarmed",aOf(e,d.who).team);
    }else if(r.kind==="escape"){
      const escape=signals.find(s=>s.kind==="position"&&s.who===r.target&&aOf(e,s.who).x>=r.exit);
      if(escape)finish(e,"reached exit",aOf(e,r.target).team);
    }else if(r.kind==="rescue"){
      const escape=signals.find(s=>s.kind==="position"&&s.who===r.subject&&aOf(e,s.who).x>=r.exit);
      if(escape)finish(e,"rescued",r.team);
    }else if(r.kind==="lethal"){
      const victim=aOf(e,r.target);if(!victim.alive)finish(e,"death",r.team);
    }else if(r.kind==="points"){
      for(const t of signals.filter(x=>x.kind==="touch"))aOf(e,t.who).score++;
      const hits=Object.values(e.actors).filter(a=>a.score>=r.points);
      if(hits.length>1)finish(e,"points tie","draw");else if(hits.length)finish(e,"points",hits[0].team);
    }
    const yielders=signals.filter(s=>s.kind==="yield");
    if(!e.end&&r.acceptYield&&yielders.length===1)finish(e,"surrender",Object.values(e.actors).find(a=>a.id!==yielders[0].who).team);
    if(!e.end&&r.acceptYield&&yielders.length>1)finish(e,"mutual surrender","draw");
  }
  function advance(e){
    while(e.queue.length&&!e.end){
      e.queue.sort((a,b)=>a.t<b.t?-1:a.t>b.t?1:a.seq-b.seq);
      const time=e.queue[0].t;e.now=time;
      const group=e.queue.filter(z=>z.t===time);e.queue=e.queue.filter(z=>z.t!==time);
      // Guard / release before same timestamp impact or pin check is an explicit illustrative tie rule.
      const priority=z=>["guard","release"].includes(z.action.kind)?0:1;
      group.sort((a,b)=>priority(a)-priority(b)||a.seq-b.seq);
      const signals=[];
      // Only independent simultaneous non-harm effects tested. Simultaneous harmful actions need atomic snapshot design.
      for(const ev of group)resolve(e,ev,signals);
      judge(e,signals);
    }
    return e;
  }
  const fx=(roll=14,value=0n,limit=value)=>({roll,reach:100,effect:typed("impact",value),outputLimit:limit});
  const ms=n=>BigInt(n)*1000n;
  function scenario(name,fn){const before=assertions;const result=fn();report.push({name,assertions:assertions-before,...result});}
  scenario("clean ring-out",()=>{let a=actor("A",400),b=actor("B",460),e=encounter([a,b],{kind:"ring"});action(e,"A","push","B",0n,ms(300),{roll:14,delta:60,stamina:1});advance(e);assert(e.end?.winner==="A","ring");assert(b.wounds.length===0&&b.x===520,"unhurt crossing");return {outcome:e.end.reason,position:b.x,rolls:e.rolls};});
  scenario("wall stops ring-out",()=>{let a=actor("A",400),b=actor("B",460),e=encounter([a,b],{kind:"ring"},{wall:490});action(e,"A","push","B",0n,ms(300),{roll:14,delta:60});advance(e);assert(!e.end&&b.x===490,"wall");assert(e.log.length===1,"collision flagged");return {outcome:"no win; collision adapter needed"};});
  scenario("simultaneous ring-out",()=>{const a=actor("A",-460),b=actor("B",460),e=encounter([a,b],{kind:"ring"});action(e,"A","move",null,0n,ms(100),{delta:-60});action(e,"B","move",null,0n,ms(100),{delta:60});advance(e);assert(e.end?.winner==="draw","tie");return {outcome:e.end.reason};});
  scenario("first touch without wound",()=>{let a=actor("A",0),b=actor("B",50),e=encounter([a,b],{kind:"first-touch"});action(e,"A","strike","B",0n,ms(300),fx());advance(e);assert(e.end?.winner==="A"&&!b.wounds.length,"touch");return {outcome:e.end.reason,rolls:e.rolls};});
  scenario("two point win",()=>{let e=encounter([actor("A",0),actor("B",50)],{kind:"points",points:2});action(e,"A","strike","B",0n,ms(300),fx());advance(e);assert(!e.end&&e.actors.A.score===1,"first point");action(e,"A","strike","B",e.now,ms(300),fx());advance(e);assert(e.end?.winner==="A"&&e.rolls===2,"second point");return {outcome:e.end.reason,points:e.actors.A.score};});
  scenario("pin maintained",()=>{let e=encounter([actor("A",0,{known:["pin","release"]}),actor("B",50)],{kind:"pin",holdUs:3000000});action(e,"A","pin","B",0n,ms(1000),{roll:14});advance(e);assert(e.end?.reason==="held pin"&&e.now===4000000n,"pin");return {outcome:e.end.reason,atUs:e.now.toString()};});
  scenario("pin released before deadline",()=>{let e=encounter([actor("A",0,{known:["pin","release"]}),actor("B",50)],{kind:"pin",holdUs:3000000});action(e,"A","pin","B",0n,ms(1000),{roll:14});const ev=e.queue.shift();e.now=ev.t;resolve(e,ev,[]);action(e,"A","release","B",e.now,ms(2500));advance(e);assert(!e.end&&e.actors.A.grip===null,"released");return {outcome:"no pin win"};});
  scenario("disarm",()=>{let a=actor("A",0,{known:["disarm"]}),b=actor("B",50);b.weapon=true;let e=encounter([a,b],{kind:"disarm"});action(e,"A","disarm","B",0n,ms(300),{roll:14});advance(e);assert(e.end?.winner==="A"&&!b.weapon&&!b.wounds.length,"disarm");return {outcome:e.end.reason};});
  scenario("honoured surrender",()=>{let e=encounter([actor("A",0),actor("B",50)],{kind:"duel",acceptYield:true});action(e,"B","yield",null,0n,ms(100),{});advance(e);assert(e.end?.winner==="A"&&e.actors.B.alive,"yield");return {outcome:e.end.reason};});
  scenario("lethal opponent rejects surrender",()=>{let e=encounter([actor("A",0),actor("B",50)],{kind:"lethal",target:"B",team:"A",acceptYield:false});action(e,"B","yield",null,0n,ms(100),{});advance(e);assert(!e.end&&e.actors.B.alive,"not accepted");action(e,"A","strike","B",e.now,ms(300),fx(14,32000n));advance(e);assert(e.end?.reason==="death","death from transmitted output");return {outcome:e.end.reason};});
  scenario("escape objective",()=>{let e=encounter([actor("A",450),actor("B",350)],{kind:"escape",target:"A",exit:500});action(e,"A","move",null,0n,ms(100),{delta:60});advance(e);assert(e.end?.winner==="A","escape");return {outcome:e.end.reason};});
  scenario("rescue despite wounded ally",()=>{let a=actor("A",0,{team:"rescuers"}),b=actor("B",50),c=actor("C",450,{team:"rescuers"});a.wounds.push("serious");let e=encounter([a,b,c],{kind:"rescue",subject:"C",team:"rescuers",exit:500});action(e,"C","move",null,0n,ms(100),{delta:60});advance(e);assert(e.end?.winner==="rescuers"&&a.wounds.length===1,"rescue");return {outcome:e.end.reason};});
  scenario("ward overflow",()=>{let a=actor("A",0),b=actor("B",50,{ward:typed("impact",3000n)}),e=encounter([a,b],{kind:"duel"});action(e,"A","strike","B",0n,ms(300),fx(14,8000n));advance(e);assert(b.ward.value===0n&&b.wounds[0]==="critical","overflow");return {outcome:e.log[0]};});
  scenario("zero Mana advanced mage",()=>{let a=actor("mage",0,{profile:profile(8),mana:0,known:["strike","spark"]}),b=actor("ordinary",50),e=encounter([a,b],{kind:"duel"});let refused=false;try{action(e,"mage","spark","ordinary",0n,ms(100),{...fx(14,1000n),mana:2});}catch{refused=true;}assert(refused&&e.rolls===0&&a.mana===0,"no spell");action(e,"mage","strike","ordinary",0n,ms(100),fx(14,40000n));advance(e);assert(!b.alive&&a.force===40000000n,"physical body");return {outcome:"spell unavailable; actual physical attack catastrophic",forceN:a.force.toString()};});
  scenario("ordinary strike cannot pierce mage",()=>{let a=actor("ordinary",0),b=actor("mage",50,{profile:profile(8)}),e=encounter([a,b],{kind:"duel"});action(e,"ordinary","strike","mage",0n,ms(300),fx(20,1000n));advance(e);assert(b.alive&&b.wounds.length===0&&e.log[0].wound==="strain","no wound from accuracy");return {outcome:"contact, no wound"};});
  scenario("body specialist force advantage",()=>{let a=actor("body",400,{profile:{...profile(8),force:400000000n}}),b=actor("mage",460,{profile:profile(8)}),e=encounter([a,b],{kind:"ring"});action(e,"body","push","mage",0n,ms(100),{roll:14,delta:60});advance(e);assert(e.end?.winner==="body","force");return {outcome:e.end.reason};});
  scenario("massive beast withstands ordinary shove",()=>{let a=actor("A",400),b=actor("beast",460,{profile:{...profile(0),force:40000n}}),e=encounter([a,b],{kind:"ring"});action(e,"A","push","beast",0n,ms(300),{roll:20,delta:60});advance(e);assert(!e.end&&b.x===460,"force gap");return {outcome:"no displacement"};});
  scenario("too-fast incoming attack",()=>{let a=actor("fast",0),b=actor("slow",50),e=encounter([a,b],{kind:"duel"});action(e,"fast","strike","slow",0n,ms(250),fx(14,1000n));assert(!react(e,"slow","fast",0n,ms(120),ms(250)),"late");advance(e);assert(b.wounds[0]==="light","actual hit");return {outcome:"reaction unavailable"};});
  scenario("prepared reaction in time",()=>{let a=actor("A",0),b=actor("B",50),e=encounter([a,b],{kind:"duel"});action(e,"A","strike","B",0n,ms(400),fx(14,1000n));assert(react(e,"B","A",0n,ms(120),ms(400)),"ready");assert(!react(e,"B","A",0n,ms(120),ms(400)),"no double reaction");advance(e);assert(b.wounds.length===0&&e.log.includes("blocked:A"),"block");return {outcome:"blocked",stamina:b.stamina};});
  scenario("out of range no success roll",()=>{let e=encounter([actor("A",0),actor("B",500)],{kind:"duel"});action(e,"A","strike","B",0n,ms(100),fx(20,1000n));advance(e);assert(e.rolls===0&&!e.actors.B.wounds.length,"range");return {outcome:"out of range",rolls:e.rolls};});
  scenario("separate pair contributions",()=>{let a=actor("human",0,{team:"pair",qi:4}),b=actor("beast",0,{team:"pair"}),c=actor("opponent",50,{ward:typed("impact",3000n)}),e=encounter([a,b,c],{kind:"duel"});action(e,"human","strike","opponent",0n,ms(200),{...fx(14,2000n),qi:2,stamina:1});action(e,"beast","strike","opponent",0n,ms(300),{...fx(14,2000n),stamina:2});advance(e);assert(a.qi===2&&a.stamina===9&&b.stamina===8&&e.rolls===2&&c.ward.value===0n&&c.wounds[0]==="light","separate effects");return {outcome:"two distinct contributions",rolls:e.rolls};});
  scenario("planet-scale exact arithmetic",()=>{const E=224n*10n**30n,W=3n*10n**31n,ward=typed("impact",W),r=absorb(typed("impact",E),ward);assert(r.absorbed+r.residual===E&&ward.value===0n,"conservation");assert(r.residual===194n*10n**30n,"no overflow");return {incoming:E.toString(),residual:r.residual.toString(),outcome:"representation only; no world simulated"};});
  scenario("incompatible ward channel",()=>{let w=typed("spatial",1000000n),r=absorb(typed("impact",500n),w);assert(r.residual===500n&&w.value===1000000n,"typed");return {outcome:"unrelated ward unchanged"};});
  scenario("scale and ward arithmetic sweep",()=>{for(let i=1;i<arcane.length;i++){let a=profile(i-1),b=profile(i);assert(b.force>a.force&&b.speed>a.speed&&b.latencyUs<a.latencyUs&&b.tolerance>a.tolerance,"growth");}for(let x=0n;x<=100n;x++)for(let y=0n;y<=100n;y++){let w=typed("impact",y),r=absorb(typed("impact",x),w);assert(r.absorbed+r.residual===x&&r.absorbed+w.value===y,"conservation");}return {outcome:"monotone fixture and exact conservation"};});
  return {scenarioCount:report.length,assertions,report};
}
console.log(JSON.stringify(runPrototype(),null,2));
