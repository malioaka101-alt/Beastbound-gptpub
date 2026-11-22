'use strict';
// #189 P4: source-measured 2D three-body footprint sweep for the
// established 125mm first-second moving interception. Its only effect
// is to reject overlapping body trajectories; source-specific original
// combat/impact must separately resolve any actual physical collision.
const Crypto=require('node:crypto'),Q=require('./typed-quantity');
const ORIGIN='witnessed-three-body-local-footprint-sweep-v2',
 STEP=125n,MAX_COORD=45000n,MAX_RADIUS=1500n;
const hash=x=>Crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),
 prose=x=>typeof x==='string'&&x.trim().length>=25&&x.length<=900;
function distance(x){
 if(x?.kind!=='distance')throw Error('Exact typed individual 2D distance required');
 return Q.validate(x);
}
function point(x){
 if(!x||Object.keys(x).sort().join('|')!=='forward|lateral')
  throw Error('Local measured forward/lateral source coordinates required');
 const a=distance(x.forward),b=distance(x.lateral);
 if(a>MAX_COORD||b>MAX_COORD)throw Error('Beyond originally supported short contact ground');
 return [a,b];
}
function radius(x){
 const r=distance(x);
 if(r<1n||r>MAX_RADIUS)throw Error('Unverified 2D actual body footprint');
 return r;
}
const sq=(x,y)=>x*x+y*y;
function separate(a0,a1,b0,b1,combined){
 const x=a0[0]-b0[0],y=a0[1]-b0[1],
  vx=a1[0]-a0[0]-(b1[0]-b0[0]),
  vy=a1[1]-a0[1]-(b1[1]-b0[1]),
  vv=sq(vx,vy),uv=x*vx+y*vy,required=combined*combined;
 if(vv===0n||uv>=0n)return sq(x,y)>required;
 if(uv<=-vv)return sq(x+vx,y+vy)>required;
 // The minimum occurs at time fraction -uv/vv. Exact rational test.
 return sq(x,y)*vv-uv*uv>required*vv;
}
function resolve(w,{separation=null,reach=null}={}){
 if(!w||Object.keys(w).sort().join('|')!==
  'currentFootprintObservation|noUnresolvedFourthBodyOrMomentum|opponentAtStart|opponentFootprintRadius|origin|partnerAtStart|partnerFootprintRadius|playerAtStart|playerFootprintRadius'||
  w.origin!==ORIGIN||!prose(w.currentFootprintObservation)||
  w.noUnresolvedFourthBodyOrMomentum!==true)
  throw Error('Original independently witnessed three-body 2D footprints required');
 const p0=point(w.playerAtStart),e0=point(w.opponentAtStart),c0=point(w.partnerAtStart);
 if(p0[0]<STEP||p0[1]!==0n||e0[1]!==0n||c0[1]!==STEP||
  e0[0]<=p0[0]||c0[0]<=p0[0]||c0[0]>=e0[0])
  throw Error('Measured original body centres contradict the short lane');
 const p1=[p0[0]-STEP,0n],e1=[...e0],c1=[c0[0],0n],
  pr=radius(w.playerFootprintRadius),er=radius(w.opponentFootprintRadius),
  cr=radius(w.partnerFootprintRadius);
 if(separation!==null&&e0[0]-p0[0]!==separation)
  throw Error('Three-body scene centres contradict original encounter separation');
 if(reach!==null&&e1[0]-c1[0]>er+cr+reach)
  throw Error('Opponent source reach does not meet the actual companion footprint');
 if(!separate(p0,p1,e0,e1,pr+er)||
  !separate(p0,p1,c0,c1,pr+cr)||
  !separate(e0,e1,c0,c1,er+cr))
  throw Error('Observed three-body sweep contains a real unresolved body collision');
 return {model:ORIGIN,sourceHash:hash(w),
  firstSecondSweep:Q.make('elapsed','1000000'),
  playerTravel:Q.make('distance',STEP),
  partnerTravel:Q.make('distance',STEP),
  pairwiseSweptClearanceVerified:true,
  noMomentumEnergyOrFuturePositionInferred:true};
}
module.exports=Object.freeze({ORIGIN,resolve,separate});
