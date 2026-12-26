"use strict";
/* ===== CINE3D · THE FILM =====
   Compiles a round into a little movie, BEFORE anything plays: every actor gets keyed tracks (where it is, which way it faces,
   its pose, its state), every item gets a track (hidden, popping into a hand, held, worn, eaten, set on the target, thrown —
   thrown ONLY when the plan says throw/shoot/roll/kick it), every effect gets a time window, the camera gets a shot list.
   The player sees a pure function of time: nothing is decided while it plays, so nothing can swap, jump or overlap mid-shot.
   - intro(W,sc): the disaster happens (calm set → the incident → people react → it stays broken).
   - fix(W,plan,sc): «what you did and how it went», 10–50 s: the hero walks in, and for every action of the plan
     (read with the game's own lexicon: the verbs, the items and the scene's things it names, in the order they were said)
     he takes out the item, walks around everything to the right spot, acts the verb out ON the target, the target reacts,
     somebody reacts; then the climax (slow motion) and the ending everyone sees: fixed, fixed by luck, chaos or backfire. */
const CF=(()=>{
const PI=Math.PI,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,u)=>a+(b-a)*u,ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
const hsh=s=>{let x=7;for(const c of String(s))x=(x*31+c.charCodeAt(0))>>>0;return x};
const angL=(a,b,u)=>{let d=((b-a)%(2*PI)+3*PI)%(2*PI)-PI;return a+d*u};
/* ---------- tracks ---------- */
function cue(A,x,z,yaw,pose,y){return{A,P:[{t:0,x,z,y:y||0}],Y:[{t:0,v:yaw,d:0}],Q:[{t:0,v:pose}],S:[]}}
const lastP=c=>c.P[c.P.length-1];
function holdP(c,t){const p=lastP(c);if(t>p.t+1e-6)c.P.push({t,x:p.x,z:p.z,y:p.y})}
/* what is done to a thing as a whole (cine3d-rig.js): turned over, blown up, shrunk, squashed, sunk into the ground. c.tf = [{t, d, s:[x,y,z], rx, rz, y, ez}, …],
   each key saying how it is from then on; tfSl(sl, v): its measured boxes so changed, and how far the model has to move (o) to stand on the ground, over the same spot */
const TF0={s:[1,1,1],rx:0,rz:0,y:0};
function tfAt(c,t){const K=c.tf;if(!K||!K.length||t<K[0].t)return null;let i=K.length-1;while(i>0&&K[i].t>t)i--;const k=K[i],p=i?K[i-1]:TF0,u=k.d>0?Math.min(1,(t-k.t)/k.d):1,e=u>=1?1:k.ez==="in"?u*u:k.ez==="out"?1-(1-u)*(1-u):k.ez==="pop"?1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2):u*u*(3-2*u),m=(a,b)=>a+(b-a)*e;
 return{s:[0,1,2].map(j=>Math.max(.001,m(p.s[j],k.s[j]))),rx:m(p.rx,k.rx),rz:m(p.rz,k.rz),y:m(p.y,k.y)}}
function tfSl(sl,v){const cx=Math.cos(v.rx),sx=Math.sin(v.rx),cz=Math.cos(v.rz),sz=Math.sin(v.rz),O=[];let m0=1e9,b0=null,b1=null;const gr=(b,q)=>b?{x0:Math.min(b.x0,q.x0),x1:Math.max(b.x1,q.x1),y0:Math.min(b.y0,q.y0),y1:Math.max(b.y1,q.y1),z0:Math.min(b.z0,q.z0),z1:Math.max(b.z1,q.z1)}:Object.assign({},q);
 for(const b of sl){if(!b){O.push(null);continue}b0=gr(b0,b);const q={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9};for(let i=0;i<8;i++){let x=(i&1?b.x1:b.x0)*v.s[0],y=(i&2?b.y1:b.y0)*v.s[1],z=(i&4?b.z1:b.z0)*v.s[2];const y1=x*sz+y*cz;x=x*cz-y*sz;y=y1*cx-z*sx;z=y1*sx+z*cx;q.x0=Math.min(q.x0,x);q.x1=Math.max(q.x1,x);q.y0=Math.min(q.y0,y);q.y1=Math.max(q.y1,y);q.z0=Math.min(q.z0,z);q.z1=Math.max(q.z1,z)}O.push(q);b1=gr(b1,q)}
 if(!b0)return{sl:O,o:[0,v.y,0]};const w=Math.min(1,4*Math.max(Math.abs(Math.sin(v.rx/2)),Math.abs(Math.sin(v.rz/2)))),bot=b0.y0*v.s[1]*(b0.y0<0?1-w:1),o=[((b0.x0+b0.x1)*v.s[0]-b1.x0-b1.x1)/2*w,bot-b1.y0+v.y,((b0.z0+b0.z1)*v.s[2]-b1.z0-b1.z1)/2*w];
 O.forEach(q=>{if(q){q.x0+=o[0];q.x1+=o[0];q.y0+=o[1];q.y1+=o[1];q.z0+=o[2];q.z1+=o[2]}});return{sl:O,o}}
function posAt(c,t){const P=c.P;if(t<=P[0].t)return P[0];let i=P.length-1;while(i>0&&P[i].t>t)i--;const a=P[i],b=P[i+1];if(!b)return a;
 const u=(t-a.t)/((b.t-a.t)||1),e=b.ez?ease(u):b.eo?1-(1-u)*(1-u):b.ei?u*u:u;return{x:lerp(a.x,b.x,e),z:lerp(a.z,b.z,e),y:lerp(a.y,b.y,b.g?u*u:e)+(b.arc?4*b.arc*u*(1-u):0)}}
function yawAt(c,t){const Y=c.Y;let i=Y.length-1;while(i>0&&Y[i].t>t)i--;const k=Y[i],v0=k.f!=null?k.f:i?Y[i-1].v:k.v;return k.d>0?v0+(k.v-v0)*(k.lin?cl((t-k.t)/k.d,0,1):ease((t-k.t)/k.d)):k.v}   // (f: the way he faced as the turn began, perhaps in the middle of another; the turn goes the way it was planned, short or long)
const stepAt=(L,t)=>{let r=null;for(const k of L){if(k.t<=t)r=k;else break}return r};
/* ---------- the steps under a walk ----------
   A walk is cut into whole steps, from the moment he sets off to the moment he stands: every step has its own place on the real
   path (where his body passes over it, facing the way he faces then), and the foot that lands there stays there until it is lifted.
   So feet never slide, whatever the speed, the curve or the slowing down. Turning on the spot is done in small steps too.
   c.gs: the walks of a track, worked out once: {t0,t1,n (steps),K:[{t0,t1,a,b,s0,s1}] (its straight pieces, with the steps done by then)} */
// who was close to whom on purpose, and when (a hug, a ride that is over): cue.engs = [[t0, t1, [actors]], …]
const near=(c,b,t)=>!!c.engs&&c.engs.some(e=>t>=e[0]&&t<=e[1]&&e[2].includes(b));
const onFloor=p=>!(p.y>.06)||!!p.up;   // (up: a slope he walks on)
function walks(c){const P=c.P,Q=c.Q,key=P.length+"|"+P[P.length-1].t+"|"+Q.length+"|"+c.Y.length;if(c.gs&&c.gs.key===key)return c.gs;
 const I=c.A.I,sc=(I.g.scale.x||1)*(I.R&&I.R.root?I.R.root.scale.x:1),out=[];out.key=key;out.sc=sc;let g=null;
 for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],d=Math.hypot(b.x-a.x,b.z-a.z),dt=b.t-a.t;
  if(b.arc||!onFloor(a)||!onFloor(b)){g=null;continue}
  if(d<.02){if(dt>.06)g=null;continue}
  if(!g){g={t0:a.t,t1:b.t,K:[],n:0};out.push(g)}
  const q=stepAt(Q,(a.t+b.t)/2),run=q&&q.v==="run"?1:0,sp=d/Math.max(.05,dt),l=run?cl(.82+sp*.16,1.3,1.62):cl(.62+sp*.18,.5,1.12);
  const s0=g.n;g.n+=d/(l*sc);g.K.push({t0:a.t,t1:b.t,a,b,s0,s1:g.n,run,h:Math.atan2(b.x-a.x,b.z-a.z)});g.t1=b.t}
 for(const g of out){// (whole steps between one sharp corner and the next: a foot is planted right in the corner)
  let i=0,n=0;const K=g.K;while(i<K.length){let j=i;while(j+1<K.length&&Math.abs(angL(K[j].h,K[j+1].h,1)-K[j].h)<.6)j++;const a=K[i].s0,L=K[j].s1-a,m=L<.35&&(i||j+1<K.length)?L:Math.max(1,Math.round(L)),k=m/L;for(let q=i;q<=j;q++){const o=K[q],u0=(o.s0-a)*k+n,u1=(o.s1-a)*k+n;o._0=u0;o._1=u1}n+=m;i=j+1}
  const N=Math.max(1,Math.round(n)),k=N/n;K.forEach(q=>{q.s0=q._0*k;q.s1=q._1*k});g.n=N;
  // the foot on the side he turns to first goes first
  const y0=yawAt(c,g.t0),y1=yawAt(c,g.t0+.25),d=angL(y0,y1,1)-y0;g.first=d>.06?1:d<-.06?-1:((Math.round(g.t0*10)&1)?1:-1)}
 return c.gs=out}
/* an animal's walk: how far it has come along its real path, how far it goes, and at(d, x, z): where the point (x, z) of its body was (in its
   own frame now) when it had come that far. animals3d.js plants each foot there; null while it stands */
const TROT={s:0,S:1,run:0,v:0,at:null},TTN={tn:1,u:0,a0:0,a1:0};
function trot(c,t){const P=c.P,key=P.length+"|"+P[P.length-1].t+"|"+c.Y.length;if(!c.ga||c.ga.key!==key){const out=[];out.key=key;let g=null;
  for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],d=Math.hypot(b.x-a.x,b.z-a.z),dt=b.t-a.t;if(b.arc||!onFloor(a)||!onFloor(b)){g=null;continue}if(d<.02){if(dt>.06)g=null;continue}
   if(!g){g={t0:a.t,t1:b.t,K:[],S:0};out.push(g)}g.K.push({t0:a.t,t1:b.t,a,b,s0:g.S,s1:g.S+d});g.S+=d;g.t1=b.t}
  out.forEach(g=>{g.run=g.S/Math.max(.05,g.t1-g.t0)>2.1*Math.sqrt(c.A.I.R.sc||1)?1:0});c.ga=out}
 const sc=(c.A.I.g.scale.x||1)*(c.A.I.R.sc||1),g=c.ga.find(q=>t>=q.t0&&t<q.t1);
 if(g){const K=g.K,k=K.find(q=>t<q.t1)||K[K.length-1],u=cl((t-k.t0)/((k.t1-k.t0)||1),0,1),e=k.b.ez?ease(u):k.b.eo?1-(1-u)*(1-u):u,px=lerp(k.a.x,k.b.x,e),pz=lerp(k.a.z,k.b.z,e),yw=yawAt(c,t),cs=Math.cos(yw),sn=Math.sin(yw);
  TROT.s=lerp(k.s0,k.s1,e)/sc;TROT.S=g.S/sc;TROT.run=g.run;TROT.v=(k.s1-k.s0)/((k.t1-k.t0)||1)/sc;const o={x:0,z:0};
  TROT.at=(d,x,z)=>{d*=sc;let q=K[0];for(const w of K){q=w;if(d<=w.s1+1e-9)break}const w=cl((d-q.s0)/((q.s1-q.s0)||1),0,1),tt=q.t0+(q.t1-q.t0)*(q.b.ez?unease(w):q.b.eo?1-Math.sqrt(Math.max(0,1-w)):w),ya=yawAt(c,d<=0?g.t0:d>=g.S?g.t1:tt),ca=Math.cos(ya),sa=Math.sin(ya);
   const wx=lerp(q.a.x,q.b.x,w)+(x*ca+z*sa)*sc-px,wz=lerp(q.a.z,q.b.z,w)+(-x*sa+z*ca)*sc-pz;o.x=(wx*cs-wz*sn)/sc;const sd=(wx*sn+wz*cs)/sc-z;o.z=z+.5*Math.tanh(sd/.5);return o};/* (round a sharp corner a long beast crosses its legs, it does not fling them out sideways) */
  return TROT}
 const Y=c.Y;let i=Y.length-1;while(i>0&&Y[i].t>t)i--;const k=Y[i];if(i>0&&k.d>0&&t<k.t+k.d){const v0=k.f!=null?k.f:Y[i-1].v,D=Math.abs(k.v-v0);if(D>.2&&onFloor(posAt(c,t))){const yw=yawAt(c,t);TTN.tn=D>1.7?2:1;TTN.u=ease((t-k.t)/k.d);TTN.a0=v0-yw;TTN.a1=k.v-yw;return TTN}}
 return null}
const GAIT={s:0,n:1,l:1,run:0,first:1,v:0,at:null},GAITB={s:0,n:1,l:1,run:0,first:1,v:0,at:null},TURN={tn:1,u:0,a0:0,a1:0},TURNB={tn:1,u:0,a0:0,a1:0};
/* what the rig needs to know at time t: his steps (or his turn on the spot), in his own frame and units; null when his feet stand still or he is in the air */
function gait(c,t,B){const W=walks(c),sc=W.sc;let g=null;for(const q of W)if(t>=q.t0&&t<q.t1){g=q;break}
 if(g){const K=g.K,k=K.find(q=>t<q.t1)||K[K.length-1],u=cl((t-k.t0)/((k.t1-k.t0)||1),0,1),b=k.b,e=b.ez?ease(u):b.eo?1-(1-u)*(1-u):u,de=b.ez?6*u*(1-u):b.eo?2*(1-u):1,G=B?GAITB:GAIT,
   px=lerp(k.a.x,b.x,e),pz=lerp(k.a.z,b.z,e),yw=yawAt(c,t),cs=Math.cos(yw),sn=Math.sin(yw),L=Math.hypot(b.x-k.a.x,b.z-k.a.z);
  const runAt=tt=>{let r=0;for(const o of[-.16,-.08,0,.08,.16]){const q=stepAt(c.Q,tt+o);r+=q&&q.v==="run"?.2:0}return r};
  G.s=lerp(k.s0,k.s1,e);G.n=g.n;G.first=g.first;G.run=runAt(t);G.v=L/((k.t1-k.t0)||1)*de/sc;G.l=L/((k.s1-k.s0)||1)/sc;
  const o={x:0,z:0,yaw:0};G.at=(i,side)=>{let q=K[0];for(const w of K){q=w;if(i<=w.s1+1e-9)break}
   const w=cl((i-q.s0)/((q.s1-q.s0)||1),0,1),qb=q.b,tt=q.t0+(q.t1-q.t0)*(qb.ez?unease(w):qb.eo?1-Math.sqrt(Math.max(0,1-w)):w),ya=i<=0?yawAt(c,g.t0):i>=g.n?yawAt(c,g.t1):yawAt(c,tt),end=i<=0||i>=g.n,
    ox=side*(end?.2:lerp(.13,.1,runAt(tt)))*sc,oz=end?side*.03*sc:0,ca=Math.cos(ya),sa=Math.sin(ya),
    wx=lerp(q.a.x,qb.x,w)+ox*ca+oz*sa-px,wz=lerp(q.a.z,qb.z,w)-ox*sa+oz*ca-pz;
   o.x=(wx*cs-wz*sn)/sc;o.z=(wx*sn+wz*cs)/sc;o.yaw=angL(yw,ya,1)-yw;return o};
  return G}
 // on the spot: turning round
 const Y=c.Y;let i=Y.length-1;while(i>0&&Y[i].t>t)i--;const k=Y[i];if(i>0&&k.d>0&&t<k.t+k.d){const v0=k.f!=null?k.f:Y[i-1].v,D=Math.abs(k.v-v0);
  if(D>.35&&onFloor(posAt(c,t))){const G=B?TURNB:TURN,yw=yawAt(c,t);G.tn=D>1.7?2:1;G.u=ease((t-k.t)/k.d);G.a0=v0-yw;G.a1=k.v-yw;return G}}
 return null}
// (the time at which an eased move has covered the share w of its way)
function unease(w){let a=0,b=1;for(let i=0;i<14;i++){const m=(a+b)/2;if(ease(m)<w)a=m;else b=m}return(a+b)/2}
// a heading is where one goes or looks (atan2(dx,dz)); people are built looking +z, animals +x (their yaw is a quarter turn less)
const FW=A=>A&&A.ani?-PI/2:0;
// a person turning round sweeps their arms (and hat) through whatever is beside them: which way round is clear?
// the short way, else the long way, else null (both touch something)
// (against everything where it stands AND everyone as they are at that moment: somebody clapping or cowering next to him too)
// (his arms as they really are then: still coming down out of the last pose, if he has only just changed it)
function bodySl(c,t){const A=c.A,Q=c.Q;if(A.per)A.I.R.seat=WW.seatOf(A,posAt(c,t).y);const n=v=>/^(walk|run)$/.test(v)?"stand":v==="sit"&&!A.sup?"sitf":v;let i=-1;for(let j=0;j<Q.length;j++){if(Q[j].t<=t)i=j;else break}
 const v=n(i>=0?Q[i].v:"stand");if(i>0&&t-Q[i].t<.32&&n(Q[i-1].v)!==v)return WW.blendSl(A.I,n(Q[i-1].v),v);return WW.poseSl(A.I,v)}
function turnWay(c,t,cur,to,p0){if(!WW||!c.A.per)return to;const p=p0||posAt(c,t),A=c.A,
  SL=bodySl(c,t),ign=[A].concat(A.sup?[A.sup]:[]),CK=FF?mkCheck(FF,WW):null,
  place=a=>SL.map((b,k)=>b?Object.assign(WW.obbR(b,p.x,p.z,a,0,p.y||0),{k}):null).filter(Boolean),
  clear=a1=>{const n=Math.max(4,Math.ceil(Math.abs(a1-cur)/.2));for(let k=1;k<=n;k++){const a=cur+(a1-cur)*k/n;if(!WW.posedFree(p.x,p.z,a,SL,ign,p.y||0)||CK&&CK.clash(c,t,place(a)))return false}return true};
 if(clear(to))return to;const alt=to-Math.sign(to-cur)*2*PI;return clear(alt)?alt:null}
function face(c,t,v,d){v+=FW(c.A);const Y=c.Y;while(Y.length>1&&Y[Y.length-1].t>t)Y.pop();const cur=yawAt(c,t);{const l=Y[Y.length-1];if(Math.abs(angL(cur,v,1)-cur)<.02&&l.t+(l.d||0)<=t+.001)return}
 let to=angL(cur,v,1);d=d==null?.3:d;if(Math.abs(to-cur)>.6){const w=turnWay(c,t,cur,to);if(w!=null&&w!==to){d*=Math.min(2,Math.abs(w-cur)/Math.abs(to-cur));to=w}}
 Y.push({t,v:to,d,f:cur})}
// he turns to look at something, as far round as he has the room for (all the way, or part of it, or not at all)
function gaze(c,t,to,d,next){const cur=yawAt(c,t),A=c.A,p=posAt(c,t),ign=[A].concat(A.sup?[A.sup]:[]),room=w=>["stand",next].every(q=>!q||WW.posedFree(p.x,p.z,w,WW.poseSl(A.I,q),ign,p.y||0));
 for(const u of[1,.7,.45,.25]){const w=cur+(angL(cur,to,1)-cur)*u;if(Math.abs(w-cur)<.12)return;if(room(w)&&turnWay(c,t,cur,w)!=null){face(c,t,w,d);return}}}
// (lock: what the plan said he does — if somebody is too close for it, it is they who hold back, not him)
function pose(c,t,v,lock){const Q=c.Q;while(Q.length>1&&Q[Q.length-1].t>t)Q.pop();if(Q[Q.length-1].v!==v)Q.push(lock?{t,v,lock:1}:{t,v})}
function state(c,t,v,md){c.S=c.S.filter(k=>k.t<t);c.S.push({t,v,md:md==null?.55:md})}
/* walk a path (list of points) from t at speed sp; the body turns into every leg; returns the arrival time */
let WW=null,FF=null;// (the world the film being compiled plays in, and the film)
function walk(c,t,pts,sp,gait,slow){if(!pts||!pts.length){holdP(c,t);return t}
 // arms down first: a pose changed a moment ago is still blending out (an arm held out swings round with him if he turns now)
 if(c.A.per){const Q=c.Q,i=Q.length-1;if(i>0&&Q[i].t<=t&&t-Q[i].t<.32&&!/^(walk|run|stand)$/.test(Q[i-1].v)&&Q[i-1].v!==Q[i].v)t=Q[i].t+.32}
 holdP(c,t);let tt=t;const p0=lastP(c);let px=p0.x,pz=p0.z;
 // running takes more room than walking (arms and legs reach a metre ahead and behind, and swing wide in the corners): no room for it, no running
 if(c.A.per&&gait==="run"&&WW){const RS=WW.poseSl(c.A.I,"run"),RC=RS.map(b=>b&&b.y1<1.6?Object.assign({},b,{x0:Math.min(b.x0,-1.12),x1:Math.max(b.x1,1.12)}):b),ig=[c.A].concat(c.A.sup?[c.A.sup]:[]);let ok=true,qx=px,qz=pz,a0=null;
  for(const q of pts){const d=Math.hypot(q.x-qx,q.z-qz);if(d<.05)continue;const a=Math.atan2(q.x-qx,q.z-qz);
   // (round a corner the next foot lands far out to the side)
   if(a0!=null)for(let k=-2;k<=6&&ok;k++){const u=Math.max(0,k/6),v=k<0?-1:1;ok=WW.posedFree(v>0?qx+(q.x-qx)/d*u*.9:qx-Math.sin(a0)*.2*-k,v>0?qz+(q.z-qz)/d*u*.9:qz-Math.cos(a0)*.2*-k,angL(a0,a,u),Math.abs(angL(a0,a,1)-a0)>.5?RC:RS,ig)}
   for(let s=a0==null?.6:.3;s<d-.2&&ok;s+=.3)ok=WW.posedFree(qx+(q.x-qx)*s/d,qz+(q.z-qz)*s/d,a,RS,ig);
   if(!ok)break;a0=a;qx=q.x;qz=q.z}
  if(!ok){gait="walk";sp=Math.min(sp,3)}}
 // a run eases into a walk for its last metres (arms swinging a metre ahead must not arrive at the target)
 if(slow&&gait==="run"){let rem=0,qx=px,qz=pz;const P2=[];for(const q of pts)rem+=Math.hypot(q.x-qx,q.z-qz),qx=q.x,qz=q.z;
  qx=px;qz=pz;let acc=0;for(let i=0;i<pts.length;i++){const q=pts[i],d=Math.hypot(q.x-qx,q.z-qz);if(acc<rem-slow&&acc+d>rem-slow&&d>.05){const u=(rem-slow-acc)/d;P2.push({x:qx+(q.x-qx)*u,z:qz+(q.z-qz)*u,sw:1})}P2.push(q);acc+=d;qx=q.x;qz=q.z}
  if(rem>slow+.3)pts=P2;else gait="walk",sp=Math.min(sp,2.6)}
 // a person makes a big turn first, on the spot, before setting off (spun round at a run, arms sweep a metre round him;
 // a long animal turns as it goes: spun on the spot its tail would sweep through whatever is beside it)
 const end0=pts[pts.length-1];
 if(c.A.per){const q=pts.find(q=>Math.hypot(q.x-px,q.z-pz)>.05);if(q){const a=Math.atan2(q.x-px,q.z-pz),cur=yawAt(c,t),d=Math.abs(angL(cur,a,1)-cur);
   // no clear way round where he stands: a shuffle (a step or two) to where there is one; failing that he turns as he walks off
   if(d>.9){let ok=turnWay(c,t,cur,angL(cur,a,1))!=null;
    if(!ok&&WW){const q0=stepAt(c.Q,t),pv=q0?q0.v:"stand",A=c.A,SL=WW.poseSl(A.I,/^(walk|run)$/.test(pv)?"stand":pv),CK=FF?mkCheck(FF,WW):null;
     sh:for(const r of[.35,.6])for(let i=0;i<8;i++){const g=i*PI/4,x=px+Math.sin(g)*r,z=pz+Math.cos(g)*r;if(!WW.posedFree(x,z,cur,SL,[A]))continue;
      if(CK&&CK.clash(c,t,SL.map((b,k)=>b?Object.assign(WW.obbR(b,x,z,cur,0,0),{k}):null).filter(Boolean)))continue;
      if(turnWay(c,t,cur,angL(cur,Math.atan2(end0.x-x,end0.z-z),1),{x,z,y:0})==null)continue;
      const dt=.25+r*.4;holdP(c,t);c.P.push({t:t+dt,x,z,y:0,ez:1});t+=dt;tt=t;px=x;pz=z;holdP(c,t);ok=true;const np=WW.path({x,z},end0,[A]);if(np)pts=np;break sh}}
    if(ok){const q2=pts.find(q=>Math.hypot(q.x-px,q.z-pz)>.05)||end0,a2=Math.atan2(q2.x-px,q2.z-pz),c2=yawAt(c,t),d2=Math.abs(angL(c2,a2,1)-c2);if(d2>.9){const dd=.22+d2*.14;face(c,t,a2,dd);t+=dd;tt=t;holdP(c,t)}}}}}
 // ... unless it has the room to turn on the spot one way or the other (its whole length swept round, the clear way)
 else if(WW&&c.A.fp){const q=pts.find(q=>Math.hypot(q.x-px,q.z-pz)>1.5)||pts[pts.length-1];if(q&&Math.hypot(q.x-px,q.z-pz)>.05){const A=c.A,a=Math.atan2(q.x-px,q.z-pz)+FW(A),cur=yawAt(c,t),d0=angL(cur,a,1)-cur;
  if(Math.abs(d0)>.9){const sl=[{x0:A.fp.x0,x1:A.fp.x1,z0:A.fp.z0,z1:A.fp.z1,y0:.05,y1:Math.max(.3,Math.min(A.I.h||1,2.4))}];let done=false;
   // round its middle, or round its hind legs (the head swings out wide), or round its front legs: the first the room allows
   const at=(up,r)=>({x:px+up*Math.cos(cur)-up*Math.cos(r),z:pz-up*Math.sin(cur)+up*Math.sin(r)});
   piv:for(const up of[0,A.fp.x0*.8,A.fp.x1*.8,A.fp.x0*.45,A.fp.x1*.45])for(const d of[d0,d0-Math.sign(d0)*2*PI]){let ok=true;
    for(let k=1;k<=24&&ok;k++){const r=cur+d*k/24,q=at(up,r);ok=WW.posedFree(q.x,q.z,r,sl,[A])}
    if(ok){const dd=.3+Math.abs(d)*(up?.22:.16);if(up)pose(c,t,gait||"run");c.Y.push({t,v:cur+d,d:dd,f:cur});
     if(up)for(let k=1;k<=12;k++){const q=at(up,cur+d*ease(k/12));c.P.push({t:t+dd*k/12,x:q.x,z:q.z,y:0})}
     const q=at(up,cur+d);t+=dd;tt=t;px=q.x;pz=q.z;holdP(c,t);done=true;
     if(up){const np=WW.path({x:px,z:pz},pts[pts.length-1],[A]);if(np)pts=np}break piv}}
   // no room to turn round where it stands: it walks round in a curve, the way an animal does, wherever there is room for one
   if(!done){const end=pts[pts.length-1],h0=cur-FW(A);let arc=null;
    for(const r of[1.2,1.7,2.3,3])for(const sg of[Math.sign(d0)||1,-(Math.sign(d0)||1)]){let x=px,z=pz,h=h0,ok=true;const K=[];
     for(let s=0;s<40;s++){const want=Math.atan2(end.x-x,end.z-z),left=angL(h,want,1)-h;if(Math.abs(left)<.3&&s>0)break;h+=sg*.25/r;x+=Math.sin(h)*.25;z+=Math.cos(h)*.25;
      if(!WW.posedFree(x,z,h+FW(A),sl,[A])){ok=false;break}K.push({x,z,h})}
     if(ok&&K.length&&Math.abs(angL(h,Math.atan2(end.x-x,end.z-z),1)-h)<.45){arc=K;break}}
    if(arc){pose(c,t,gait||"run");const v=Math.min(sp,2.4);let ta=t;for(const k of arc){ta+=.25/v;c.P.push({t:ta,x:k.x,z:k.z,y:0});const y0=yawAt(c,ta-.25/v);c.Y.push({t:ta-.25/v,v:angL(y0,k.h+FW(A),1),d:.25/v,f:y0})}
     const np=WW.path({x:arc[arc.length-1].x,z:arc[arc.length-1].z},end,[A]);t=ta;tt=t;px=arc[arc.length-1].x;pz=arc[arc.length-1].z;if(np)pts=np}}}}}
 pose(c,t,gait||"walk");const n=pts.length;
 for(let i=0;i<n;i++){const q=pts[i],d=Math.hypot(q.x-px,q.z-pz);if(d<.02)continue;const dt=d/sp,early=i&&c.A.per&&tt-t>.3?.12:0;face(c,tt-early,Math.atan2(q.x-px,q.z-pz),Math.min(.24,early+dt*.8));   // (into a corner he turns as he comes to it, not after it)

  if(i===n-1&&d>.5){const u=(d-.4)/d,mx=px+(q.x-px)*u,mz=pz+(q.z-pz)*u;tt+=dt*u;c.P.push({t:tt,x:mx,z:mz,y:0});pose(c,tt,"stand");tt+=.4/sp*1.8;c.P.push({t:tt,x:q.x,z:q.z,y:0,eo:1})}
  else{tt+=dt;c.P.push({t:tt,x:q.x,z:q.z,y:0})}px=q.x;pz=q.z;if(q.sw){pose(c,tt,"walk");sp=Math.min(sp,2.6)}}
 return tt}
function hop(c,t,dur,x,z,y,h){holdP(c,t);c.P.push({t:t+dur,x,z,y,arc:h==null?.5:h});return t+dur}
/* ---------- verbs: how each action of the lexicon is acted out ----------
   m: touch (stands right at the target) · near (a step back: streams) · proj (from afar: ONLY throw/shoot/roll/kick-with-an-item)
      self (does it to himself, in front of the problem) · face (does it toward the target) · on (gets on it) · give (hands it to someone) · run
   p: pose · h: how the item is held (R right hand, B both hands, 0 not held) · d: stand-off from the target's surface · u: seconds
   f: what becomes of the item (k kept, p left ON the target, e eaten/drunk, t thrown, g given, w worn) · x: the effect on the target */
const VB={
 throw:{m:"proj",p:"throw",h:"R",d:3.2,u:1.5,f:"t",x:"impact"},shoot:{m:"proj",p:"throw",h:"R",d:3.4,u:1.4,f:"t",x:"impact",flat:1},roll:{m:"proj",p:"put",h:"R",d:3,u:1.5,f:"t",x:"impact",roll:1},
 kick:{m:"touch",p:"kick",h:0,d:.3,u:1.6,f:"k",x:"hit",hz:1.4,hp:.47},
 hit:{m:"touch",p:"hit",h:"R",d:.25,u:2,f:"k",x:"hit",hz:1.9,hp:.74},smash:{m:"touch",p:"hit",h:"R",d:.25,u:2,f:"k",x:"hit",hz:1.9,hp:.74},
 hammer:{m:"touch",p:"hammer",h:"R",d:.2,u:2,f:"k",x:"hit",hz:3.6,hp:.82},repair:{m:"touch",p:"hammer",h:"R",d:.2,u:2.2,f:"k",x:"fix",hz:3.6,hp:.82},
 cut:{m:"touch",p:"cut",h:"R",d:.2,u:1.8,f:"k",x:"cut"},mix:{m:"touch",p:"stir",h:"R",d:.2,u:1.8,f:"k",x:"stir"},cook:{m:"touch",p:"stir",h:"R",d:.2,u:2,f:"k",x:"stir"},
 shake:{m:"touch",p:"shake",h:"R",d:.35,u:1.6,f:"k",x:"sparkle"},heat:{m:"touch",p:"give",h:"R",d:.35,u:1.8,f:"k",x:"heat"},
 dry:{m:"touch",p:"wipe",h:"R",d:.2,u:1.8,f:"k",x:"wipe"},wash:{m:"touch",p:"wipe",h:"R",d:.2,u:1.8,f:"k",x:"wash"},squeeze:{m:"touch",p:"squeeze",h:"B",d:.3,u:1.6,f:"k",x:"drip"},
 switch:{m:"touch",p:"press",h:"R",d:.25,u:1.3,f:"k",x:"switch"},unplug:{m:"touch",p:"pull",h:0,d:.25,u:1.3,f:"k",x:"zap"},
 dig:{m:"touch",p:"dig",h:"B",d:.35,u:2.2,f:"k",x:"dig"},sweep:{m:"touch",p:"sweep",h:"B",d:.35,u:2,f:"k",x:"dust"},
 tape:{m:"touch",p:"tie",h:"R",d:.2,u:1.8,f:"p",x:"tape"},wrap:{m:"touch",p:"tie",h:"R",d:.2,u:2,f:"p",x:"wrap"},tie:{m:"touch",p:"tie",h:"R",d:.2,u:2,f:"p",x:"wrap"},
 cover:{m:"touch",p:"put",h:"B",d:.2,u:1.6,f:"p",x:"cover"},plug:{m:"touch",p:"push",h:"R",d:.2,u:1.6,f:"p",x:"plug"},insert:{m:"touch",p:"push",h:"R",d:.2,u:1.6,f:"p",x:"plug"},
 close:{m:"touch",p:"push",h:"R",d:.2,u:1.4,f:"p",x:"plug"},hang:{m:"touch",p:"lift",h:"R",d:.25,u:1.6,f:"p",x:"top"},hold:{m:"touch",p:"push",h:"R",d:.2,u:1.8,f:"k",x:"hold"},
 bury:{m:"touch",p:"dig",h:"R",d:.35,u:2,f:"p",x:"bury"},put:{m:"touch",p:"put",h:"R",d:.25,u:1.4,f:"p",x:"top"},give:{m:"give",p:"give",h:"R",d:.35,u:1.4,f:"g",x:"give"},
 use:{m:"touch",p:"give",h:"R",d:.3,u:1.6,f:"k",x:"use"},pull:{m:"touch",p:"pull",h:"R",d:.25,u:2,f:"k",x:"pull"},remove:{m:"touch",p:"pull",h:"R",d:.25,u:1.8,f:"k",x:"pull"},
 open:{m:"touch",p:"pull",h:"R",d:.25,u:1.6,f:"k",x:"open"},push:{m:"touch",p:"push",h:"R",d:.2,u:2,f:"k",x:"push"},lift:{m:"touch",p:"lift",h:"R",d:.25,u:2,f:"k",x:"lift"},
 spray:{m:"near",p:"spray",h:"R",d:1.2,u:2,f:"k",x:"stream"},extinguish:{m:"near",p:"spray",h:"R",d:1.2,u:2.2,f:"k",x:"foam"},cool:{m:"near",p:"spray",h:"R",d:1.2,u:2,f:"k",x:"cold"},
 paint:{m:"near",p:"spray",h:"R",d:1,u:2,f:"k",x:"paint"},suck:{m:"near",p:"spray",h:"R",d:.9,u:2,f:"k",x:"suck"},pour:{m:"near",p:"pour",h:"R",d:.45,u:2,f:"k",x:"pour"},
 fill:{m:"near",p:"pour",h:"R",d:.45,u:2,f:"k",x:"pour"},blow:{m:"near",p:"shout",h:0,d:1.1,u:1.8,f:"k",x:"blow"},spin:{m:"near",p:"spin",h:"R",d:1.3,u:2,f:"k",x:"whirl"},
 jump:{m:"self",p:"hop",h:"R",d:1.3,u:1.6,f:"k",x:"jump"},run:{m:"run",p:"cheer",h:"R",d:.6,u:.8,f:"k",x:"none"},climb:{m:"on",p:"climb",h:0,d:.3,u:1.8,f:"k",x:"climb"},
 rise:{m:"on",p:"climb",h:0,d:.3,u:2,f:"k",x:"rise"},dance:{m:"self",p:"dance",h:"R",d:1.4,u:2,f:"k",x:"notes"},hide:{m:"self",p:"hide",h:0,d:.7,u:1.6,f:"k",x:"none"},
 scare:{m:"face",p:"scare",h:"R",d:1,u:1.6,f:"k",x:"scare"},call:{m:"self",p:"phone",h:"R",d:1.4,u:2,f:"k",x:"call"},read:{m:"self",p:"read",h:"B",d:1.4,u:2,f:"k",x:"read"},
 film:{m:"face",p:"film",h:"R",d:1.6,u:1.8,f:"k",x:"film"},shout:{m:"face",p:"shout",h:0,d:1.2,u:1.6,f:"k",x:"shout"},sing:{m:"self",p:"sing",h:"R",d:1.4,u:2,f:"k",x:"notes"},
 pray:{m:"self",p:"pray",h:0,d:1.4,u:1.8,f:"k",x:"pray"},distract:{m:"face",p:"wave",h:"R",d:1.4,u:1.8,f:"k",x:"distract"},wave:{m:"self",p:"wave",h:"R",d:1.4,u:2.1,f:"k",x:"sparkle"},
 eat:{m:"self",p:"eat",h:"R",d:1.4,u:2,f:"e",x:"eat"},drink:{m:"self",p:"eat",h:"R",d:1.4,u:1.8,f:"e",x:"drink"},play:{m:"self",p:"steer",h:"B",d:1.4,u:2,f:"k",x:"play"},
 wear:{m:"self",p:"put",h:"R",d:1.4,u:1.4,f:"w",x:"wear"},sit:{m:"on",p:"sit",h:0,d:.3,u:1.8,f:"k",x:"sit"},sleep:{m:"self",p:"sitf",h:0,d:1,u:2,f:"k",x:"zzz"},
 shade:{m:"give",p:"shade",h:"R",d:.35,u:2.4,f:"k",x:"shade"},
 // what people do to themselves and to each other (his own verbs from js/02b-who.js; everybody else uses them all)
 laugh:{m:"self",p:"laugh",h:0,d:1.4,u:1.7,f:"k",x:"lol"},cry:{m:"self",p:"cry",h:0,d:1.4,u:1.8,f:"k",x:"none"},cheer:{m:"self",p:"cheer",h:0,d:1.4,u:1.6,f:"k",x:"cheer"},clap:{m:"self",p:"clap",h:0,d:1.4,u:1.7,f:"k",x:"cheer"},
 panic:{m:"self",p:"panic",h:0,d:1.4,u:1.7,f:"k",x:"none"},faint:{m:"self",p:"sitf",h:0,d:1.2,u:2,f:"k",x:"stars"},fall:{m:"self",p:"sitf",h:0,d:1.2,u:1.8,f:"k",x:"stars"},stand:{m:"self",p:"stand",h:0,d:1.4,u:1,f:"k",x:"none"},wake:{m:"self",p:"cheer",h:0,d:1.4,u:1.3,f:"k",x:"cheer"},
 wake:{m:"face",p:"shout",h:0,d:1.5,u:2.1,f:"k",x:"wake"},
 look:{m:"face",p:"look",h:0,d:1.4,u:1.6,f:"k",x:"look"},glance:{m:"face",p:"point",h:0,d:1.4,u:1.5,f:"k",x:"none"},angry:{m:"face",p:"angry",h:0,d:1.3,u:1.7,f:"k",x:"grr"},order:{m:"face",p:"point",h:0,d:1.4,u:1.7,f:"k",x:"order"},magic:{m:"face",p:"spray",h:0,d:1.7,u:1.9,f:"k",x:"magic"},
 calm:{m:"touch",p:"give",h:0,d:.35,u:1.7,f:"k",x:"calm"},heal:{m:"touch",p:"give",h:"R",d:.35,u:1.9,f:"k",x:"calm"},help:{m:"touch",p:"push",h:0,d:.25,u:1.8,f:"k",x:"push"},take:{m:"touch",p:"pull",h:0,d:.25,u:1.7,f:"k",x:"pull"},
 chase:{m:"run",p:"shout",h:0,d:.7,u:1,f:"k",x:"none"},
 // the second wave: what he says, smells, checks, mends, swaps, blows up… (FX2 below)
 seek:{m:"face",p:"seek",h:0,d:1,u:2.1,f:"k",x:"seek"},wait:{m:"self",p:"wait",h:0,d:1.4,u:2.3,f:"k",x:"wait"},expel:{m:"face",p:"point",h:0,d:1.1,u:1.8,f:"k",x:"expel"},
 say:{m:"face",p:"talk",h:0,d:1.1,u:2.3,f:"k",x:"say"},sorry:{m:"face",p:"sorry",h:0,d:1,u:2.1,f:"k",x:"sorry"},hug:{m:"give",p:"hug",h:0,d:.3,u:2.1,f:"k",x:"hug"},bite:{m:"touch",p:"bite",h:0,d:.25,u:1.8,f:"k",x:"bite"},
 sew:{m:"touch",p:"sew",h:0,d:.2,u:2.3,f:"k",x:"sew"},swap:{m:"touch",p:"push",h:"R",d:.25,u:1.8,f:"p",x:"swap"},connect:{m:"touch",p:"press",h:"R",d:.25,u:1.8,f:"p",x:"connect"},
 tidy:{m:"touch",p:"wipe",h:0,d:.2,u:2.1,f:"k",x:"tidy"},move:{m:"touch",p:"push",h:0,d:.2,u:2,f:"k",x:"push"},burn:{m:"near",p:"give",h:"R",d:.75,u:2.1,f:"k",x:"burn"},blast:{m:"near",p:"ears",h:0,d:2.3,u:2.3,f:"k",x:"blast"},
 smell:{m:"touch",p:"smell",h:0,d:.35,u:1.9,f:"k",x:"smell"},touch:{m:"touch",p:"press",h:0,d:.2,u:1.5,f:"k",x:"touch"},check:{m:"touch",p:"think",h:0,d:.35,u:2.1,f:"k",x:"check"},stop:{m:"face",p:"stop",h:0,d:1.1,u:1.8,f:"k",x:"stop"},
 whistle:{m:"face",p:"whistle",h:0,d:1.2,u:1.8,f:"k",x:"whistle"},breathe:{m:"self",p:"breathe",h:0,d:1.4,u:2.3,f:"k",x:"breathe"},pay:{m:"give",p:"give",h:0,d:.35,u:1.7,f:"g",x:"pay"},sell:{m:"face",p:"talk",h:0,d:1,u:2,f:"k",x:"sell"},
 tickle:{m:"touch",p:"tickle",h:0,d:.3,u:2,f:"k",x:"tickle"},earplug:{m:"self",p:"ears",h:"R",d:1.3,u:2,f:"k",x:"sparkle"},
 // (done to a thing of the set, these are cine3d-rig.js; this is what is left of them for an item in his hands, or where there is no room)
 grow:{m:"near",p:"spray",h:"R",d:.9,u:2,f:"k",x:"sparkle"},shrink:{m:"near",p:"spray",h:"R",d:.9,u:2,f:"k",x:"sparkle"},squash:{m:"touch",p:"hammer",h:"R",d:.2,u:2,f:"k",x:"hit",hz:3.6,hp:.82},stretch:{m:"touch",p:"pull",h:"R",d:.25,u:2,f:"k",x:"pull"},
 flip:{m:"touch",p:"lift",h:"R",d:.25,u:2,f:"k",x:"lift"},split:{m:"touch",p:"cut",h:"R",d:.2,u:1.8,f:"k",x:"cut"},freeze:{m:"near",p:"spray",h:"R",d:1.2,u:2,f:"k",x:"cold"},melt:{m:"touch",p:"give",h:"R",d:.35,u:1.8,f:"k",x:"heat"},
 vanish:{m:"near",p:"spray",h:"R",d:.9,u:2,f:"k",x:"sparkle"},become:{m:"near",p:"spray",h:"R",d:.9,u:2,f:"k",x:"sparkle"},copy:{m:"near",p:"spray",h:"R",d:.9,u:2,f:"k",x:"sparkle"},sink:{m:"touch",p:"dig",h:"B",d:.35,u:2.2,f:"k",x:"dig"},
 enter:{m:"self",p:"hop",h:0,d:1.3,u:1.6,f:"k",x:"jump"},
 // (these have scenes of their own, cine3d-moves.js; this is what is left of them where there is no room for that)
 trip:{m:"self",p:"wait",h:0,d:1.4,u:1.7,f:"k",x:"wait"},fetch:{m:"self",p:"cheer",h:"R",d:1.4,u:1.4,f:"k",x:"cheer"},build:{m:"touch",p:"hammer",h:"R",d:.2,u:2.4,f:"k",x:"hit",hz:3.6,hp:.82},write:{m:"self",p:"write",h:0,d:1.3,u:2.2,f:"k",x:"write"},
 ride:{m:"on",p:"cheer",h:0,d:.3,u:2,f:"k",x:"climb"},fly:{m:"on",p:"climb",h:0,d:.3,u:2,f:"k",x:"rise"},swim:{m:"self",p:"swim",h:0,d:1.6,u:2.2,f:"k",x:"wet"},crawl:{m:"self",p:"crawl",h:0,d:1.6,u:2,f:"k",x:"dust"},
 kickit:{m:"proj",p:"kick",h:"R",d:2.6,u:1.4,f:"t",x:"impact",roll:1}};
/* words people say (Arabic is the source; English comes from scripts/i18n) */
const GRR=["يا خي!","خلاص!","والله ما يصير!"];
const SAY={good:["يا سلام!","كفو!","ذيب!","هذا الكلام!","والله إنها فكرة!"],bad:["وش يسوي ذا؟!","لا لا لا!","يا ساتر!","الله يهديك!","هذا وش دخله؟!"],
 saved:["كفو والله!","يا بطل!","فزعة ولا أحلى!","الله يعطيك العافية!"],absurd_win:["صدفة؟!","معقولة؟!","كيف صارت؟!","والله ما فهمت بس كفو!"],
 chaotic_fail:["خربتها!","الحقوا!","يا ويلي!","وش سويت؟!"],backfire:["هههههه!","تستاهل!","ارتدّت عليك!","الله لا يضرّك!"],eat:["بالعافية!","وقت أكل هذا؟!"],call:["ألو؟ تعال بسرعة!","ألو! الحقنا!"],read:["مكتوب هنا…","أول خطوة: افزع!","آها، فهمت!"],
 say:["يا جماعة اسمعوني!","عندي فكرة!","الموضوع بسيط!","هدّوا، هدّوا!"],oh:["يا ويلي!","وش صار؟!","يا ساتر!","الحقونا!","لا لا لا!","راحت علينا!"],ohfire:["نار! نار!","الحقوا النار!"],ohwet:["غرقنا!","الموية! الموية!"],ohman:["بسم الله عليك!","وش فيك؟!"],ohlol:["هههههه!"]};
/* ---------- the second wave's effects: one table for the hero and for everybody else (cine3d-help.js) ----------
   q: who does it (c), to what (T; tc: its track, if it is somebody who can answer), where his hands meet it (cp), from ta to te; i: a number that
   changes the words from film to film; good: it is the right thing to do; say: his own words, if he gave any */
const wd2=(k,i)=>{const w=typeof LEX!=="undefined"&&LEX.byK[k]&&LEX.byK[k].w;return w?w[i%w.length]:""};
const FX2=(()=>{
 const at=q=>({a:"world",p:q.cp}),head=(q,dy)=>({a:"head",c:q.c,dy:dy||.9}),hand=q=>({a:"hand",c:q.c}),T0=(q,u)=>q.ta+(q.te-q.ta)*u;
 // what somebody makes of it (sitting or lying down he only listens)
 const does=(q,u,v)=>{if(q.tc)pose(q.tc,T0(q,u),v)},pop=(F,q,u,s,col,dy)=>F.pop(T0(q,u),s,head(q,dy),col);
 // a thing in pieces, torn, flat, off… is right again under his hands (the plan fails in the end? then it comes apart again); not if it would grow into him
 const mend=(F,q,u,re,md,to)=>{const A=q.T;if(!A||A.per||A.ani||(A.riders||[]).length||!q.good)return false;const c=F.cueOf(A);if(!c)return false;const s=stepAt(c.S,q.ta),st=s?s.v:A.st0;if(!re.test(st))return false;
  const t=T0(q,u),n0=c.S.length,W=F.W,CK=mkCheck(F,W);state(c,t,to||W.RES.ok[st]||"idle",md==null?.4:md);let bad=false;for(let x=t;x<q.te+.4&&!bad;x+=.08)bad=CK.clash(q.c,x,CK.at(q.c,x));if(bad)c.S.length=n0;return!bad};
 const BAD=/^(broken|exploded|torn|flat|fallen|dirty|spill|leaking|melted|jammed|off|empty|smoking|burning|hot|frozen)$/;
 return{
 seek(F,q){pop(F,q,.1,wd2("seek",q.i),"#7ff0ff");pop(F,q,.46,"؟","#ffe14d",1.1);F.snd(T0(q,.46),"pop");pop(F,q,.8,q.good?"لقيته!":"ما لقيت شي!",q.good?"#3ddc84":"#ff8a1e");if(q.good)F.addFx("sparkle",T0(q,.8),T0(q,.8)+1.2,at(q),{s:.7})},
 wait(F,q){[.1,.36,.62].forEach((u,k)=>{pop(F,q,u,k%2?"توك…":"تك…","#cfd8ff",.9+k%2*.2);F.snd(T0(q,u),"tick")});pop(F,q,.86,"صبرررر!","#ff8a1e")},
 expel(F,q){pop(F,q,.14,wd2("expel",q.i),"#ff4b5c");F.addFx("wave1",q.ta+.2,q.ta+1.5,{a:"head",c:q.c},{s:.9});F.snd(q.ta+.2,"boom");does(q,.3,q.T&&q.T.ani?"scared":"shocked")},
 say(F,q){F.bub(q.ta+.1,q.te+.15,q.c.A,q.say||SAY.say[q.i%SAY.say.length]);F.snd(q.ta+.1,"pop");does(q,.72,q.T&&q.T.ani?"idle":q.good?"clap":"angry")},
 sorry(F,q){F.bub(q.ta+.15,q.te+.1,q.c.A,q.say||wd2("sorry",q.i));F.snd(q.ta+.15,"pop");F.addFx("sweat",q.ta+.2,q.te-.2,{a:"head",c:q.c},{s:.6});does(q,.7,q.T&&q.T.ani?"happy":q.good?"laugh":"angry");if(q.good&&q.tc)F.addFx("hearts",T0(q,.7),q.te+.5,{a:"head",c:q.tc},{s:.9})},
 hug(F,q){F.addFx("hearts",T0(q,.16),q.te+.4,{a:"head",c:q.c,dy:.5},{s:1.15});pop(F,q,.3,wd2("hug",q.i),"#ff8ad8",1.2);F.snd(T0(q,.2),"magic");does(q,.24,q.T&&q.T.ani?"happy":q.good?"laugh":"shocked")},
 bite(F,q){const soft=q.T&&(q.T.per||q.T.ani||q.T.fam==="food");[.3,.55,.8].forEach((u,k)=>{F.snd(T0(q,u),"snap");F.addFx("debris",T0(q,u),T0(q,u)+1.5,at(q),{s:.35})});F.pop(T0(q,.28),wd2("bite",q.i),at(q),"#ffe14d");does(q,.4,q.T&&q.T.ani?"scared":"panic");
  if(q.tc&&q.T.per)F.pop(T0(q,.52),"آآآخ!",{a:"head",c:q.tc,dy:.9},"#ff4b5c");else if(!soft){pop(F,q,.78,"أي! سنّي!","#ff4b5c");F.addFx("stars",T0(q,.8),q.te+.5,{a:"head",c:q.c},{s:.6})}else if(q.T.fam==="food")pop(F,q,.78,"😋")},
 sew(F,q){for(let u=.12;u<.72;u+=.15){F.addFx("spark1",T0(q,u),T0(q,u)+.5,at(q),{s:.18});F.snd(T0(q,u),"tick")}F.pop(T0(q,.25),wd2("sew",q.i),at(q),"#ff8ad8");if(q.T)F.patches.push({t:T0(q,.72),kind:"sew",A:q.T,p:q.cp,n:q.n||[0,0,1],id:null,md:mend(F,q,.72,/^(broken|torn|exploded)$/,.35)?.37:0});F.addFx("sparkle",T0(q,.72),T0(q,.72)+1.2,at(q),{s:.7})},
 swap(F,q){const t=T0(q,.5),c=q.mid||q.cp;F.addFx("puff1",t,t+1.7,{a:"world",p:c},{s:1.25,col:0xffffff});F.addFx("sparkle",t+.2,t+1.4,{a:"world",p:c},{s:1.4});F.snd(t,"whoosh");mend(F,q,.56,BAD,.3);F.pop(T0(q,.68),wd2("swap",q.i),{a:"world",p:c},"#3ddc84");F.snd(T0(q,.68),"magic")},
 connect(F,q){const t=T0(q,.45);F.addFx("zap1",t,t+1,at(q),{s:.6});F.snd(t,"snap");F.pop(t,wd2("connect",0),at(q),"#7ff0ff");if(mend(F,q,.62,/^(off|jammed|empty|broken)$/,.2,"on"))F.pop(T0(q,.75),"اشتغل!",at(q),"#3ddc84");F.addFx("sparkle",T0(q,.7),T0(q,.7)+1.2,at(q),{s:.7})},
 tidy(F,q){const B=q.T&&F.W.box(q.T),y=q.cp[1];[[0,0],[-.6,.3],[.6,.5],[0,.8]].forEach(([d,h],k)=>{const p=B?[B.x+d*Math.min(1.2,F.W.ext(B,1,0)+.2),y+h,q.cp[2]]:q.cp;F.addFx("sparkle",T0(q,.15+k*.2),T0(q,.15+k*.2)+1.2,{a:"world",p},{s:.55});F.snd(T0(q,.15+k*.2),"pop")});mend(F,q,.7,/^(dirty|spill|fallen|torn|empty)$/,.4);pop(F,q,.6,wd2("tidy",q.i),"#ffe14d")},
 burn(F,q){F.addFx("fire",q.ta+.4,q.te+.7,at(q),{s:.55});F.addFx("smoke",q.ta+.8,q.te+1.4,{a:"world",p:[q.cp[0],q.cp[1]+.5,q.cp[2]]},{s:.5});F.addFx("flare",q.ta+.35,q.ta+1.5,at(q),{s:.6});F.snd(q.ta+.35,"whoosh");F.pop(q.ta+.5,wd2("burn",q.i),at(q),"#ff8a1e");does(q,.3,q.T&&q.T.ani?"scared":"panic")},
 blast(F,q){const t=T0(q,.6),B=q.T&&F.W.box(q.T),p=B?[B.x,Math.max(.6,Math.min(2,(B.y0+B.y1)/2)),B.z]:q.cp,h=posAt(q.c,q.ta),c=q.cp,dx=c[0]-h.x,dz=c[2]-h.z,l=Math.hypot(dx,dz)||1;
  F.addFx("fuse",q.ta+.1,t,{a:"world",p:[h.x+dx/l*.75,.06,h.z+dz/l*.75]},{to:[c[0],.06,c[2]],d:t-q.ta-.1});["٣","٢","١"].forEach((s,k)=>{pop(F,q,.06+k*.17,s,"#ffe14d");F.snd(T0(q,.06+k*.17),"tick")});
  F.addFx("flare",t,t+1.2,{a:"world",p},{s:1.25});F.addFx("burst",t,t+.7,{a:"world",p},{s:1.4,col:0xff8a1e});F.addFx("debris",t,t+1.5,{a:"world",p},{s:1.2});F.addFx("shock",t,t+.6,{a:"world",p:[p[0],.2,p[2]]},{s:1.5});F.addFx("puff1",t+.1,t+1.9,{a:"world",p},{s:1.5,col:0x8f8f98});F.addFx("smoke",t+.2,q.te+1.6,{a:"world",p},{s:.7});
  F.flash.push([t,.7]);F.shk.push([t,.45,.8]);F.snd(t,"boom");F.snd(t+.08,"roar");F.pop(t,wd2("blast",q.i),{a:"world",p:[p[0],p[1]+1,p[2]]},"#ff4b5c");if(q.T&&!q.T.per&&!q.T.ani&&!(q.T.riders||[]).length)F.wob=(F.wob||[]).concat([{A:q.T,t0:t,t1:q.te+.1,k:"push",s:.8}]);
  F.W.A.forEach(A=>{if(A===q.c.A||A.sup||!(A.per||A.ani)||/^(faint|sleep)$/.test(A.st0))return;const o=F.cueOf(A);if(o&&(!o.on||t<o.on[1]))pose(o,t+.12,A.ani?"scared":"panic")})},
 smell(F,q){F.addFx("smell",q.ta+.1,q.te+.3,at(q),{s:.7});pop(F,q,.1,"شم شم!","#b5dc5a");[.1,.22,.34].forEach(u=>F.snd(T0(q,u),"tick"));pop(F,q,.68,q.good?"ريحة طيبة!":"وععععع!",q.good?"#3ddc84":"#b5dc5a");does(q,.3,q.T&&q.T.ani?"idle":"shocked")},
 touch(F,q){const s=q.T?(stepAt((F.cueOf(q.T)||{S:[]}).S,q.ta)||{v:q.T.st0}).v:"",t=T0(q,.5),hot=/^(hot|burning|smoking)$/.test(s),el=/^(off|jammed)$/.test(s)&&q.T.I.elec;F.addFx("ring",t,t+.7,at(q),{s:.5});F.snd(t,"pop");F.pop(t,hot?"أححح! حار!":el?"زززت!":wd2("touch",q.i),at(q),hot||el?"#ff4b5c":"#ffe14d");
  if(hot)F.addFx("steam",t,q.te+.6,hand(q),{s:.4});if(el)F.addFx("zap1",t,t+1,at(q),{s:.6});does(q,.55,q.T&&q.T.ani?"happy":"laugh")},
 check(F,q){pop(F,q,.1,"همممم…","#cfd8ff");F.addFx("ring",T0(q,.35),T0(q,.6),at(q),{s:.5});F.snd(T0(q,.35),"tick");pop(F,q,.7,q.good?"عرفت العلّة!":"ما فهمت شي!",q.good?"#3ddc84":"#ff8a1e");if(q.good)F.pop(T0(q,.7),"💡",head(q,1.6),"#ffe14d");F.snd(T0(q,.7),"pop")},
 stop(F,q){F.addFx("wave1",q.ta+.2,q.ta+1.5,{a:"head",c:q.c},{s:1});F.snd(q.ta+.2,"horn");pop(F,q,.14,wd2("stop",q.i),"#ff4b5c");if(q.tc)does(q,.42,q.T.ani?"idle":"stand");else mend(F,q,.45,/^(moving|shaking|spinning|ringing|flying|floating)$/,.5)},
 whistle(F,q){F.addFx("notes",q.ta+.2,q.te,{a:"head",c:q.c},{s:.8});F.addFx("wave1",q.ta+.15,q.ta+1.45,{a:"head",c:q.c},{s:.8});F.snd(q.ta+.15,"toot");F.snd(T0(q,.55),"toot");pop(F,q,.14,wd2("whistle",q.i),"#7ff0ff");
  F.W.A.forEach(A=>{if(!A.ani||A.sup||A.st0==="sleep")return;const o=F.cueOf(A);if(o&&(!o.on||q.ta<o.on[1]))pose(o,T0(q,.4),"idle")});if(q.tc&&q.T.per)does(q,.45,"shocked")},
 breathe(F,q){pop(F,q,.12,"شهيييق…","#7ff0ff");pop(F,q,.55,"زفيييير…","#cfd8ff");F.addFx("breath",T0(q,.55),q.te,{a:"head",c:q.c},{s:1.1});F.addFx("sparkle",T0(q,.75),T0(q,.75)+1.2,{a:"head",c:q.c},{s:.8});F.snd(T0(q,.1),"whoosh")},
 pay(F,q){F.addFx("bills",q.ta+.25,q.te+.2,hand(q),{s:.8});F.snd(T0(q,.4),"cash");pop(F,q,.3,wd2("pay",q.i),"#3ddc84");does(q,.6,q.T&&q.T.ani?"happy":"clap")},
 sell(F,q){F.bub(q.ta+.1,T0(q,.72),q.c.A,q.say||"من يشتري؟ لقطة!");F.pop(T0(q,.76),wd2("sell",q.i),at(q),"#3ddc84");F.snd(T0(q,.76),"cash");F.addFx("bills",T0(q,.72),q.te+.4,at(q),{s:.8});does(q,.5,"laugh")},
 tickle(F,q){pop(F,q,.1,wd2("tickle",0),"#ff8ad8");F.snd(q.ta+.15,"pop");if(q.tc){does(q,.12,q.T.ani?"happy":"laugh");F.pop(T0(q,.42),q.T.ani?"هع هع!":"هههه! بس بس!",{a:q.T.per?"head":"top",c:q.tc,dy:.9},"#ffe14d");F.addFx("tears",T0(q,.4),q.te,{a:q.T.per?"head":"top",c:q.tc},{s:.5})}else pop(F,q,.6,"ما يضحك!","#ff8a1e")},
 look(F,q){pop(F,q,.12,wd2("look",q.i),"#7ff0ff");F.addFx("ring",T0(q,.4),T0(q,.7),at(q),{s:.6});F.snd(T0(q,.12),"pop")},
 write(F,q){for(let u=.08;u<.85;u+=.11)F.snd(T0(q,u),"scrib");pop(F,q,.15,wd2("write",0),"#ffe14d");pop(F,q,.8,"مكتوب!","#3ddc84")},
 wake(F,q){[.08,.44].forEach(u=>{F.addFx("wave1",T0(q,u),T0(q,u)+1.3,{a:"head",c:q.c},{s:1.15});F.snd(T0(q,u),"horn")});F.shk.push([q.ta+.18,.2,.25]);pop(F,q,.08,wd2("wake",q.i),"#ffe14d");
  // whoever is asleep sits up and rubs his eyes (if there is room to)
  const CK=mkCheck(F,F.W);let n=0;F.W.A.forEach(A=>{if(A===q.c.A||!A.per||A.sup||n>3)return;const o=F.cueOf(A),s=o&&stepAt(o.Q,q.ta);if(!s||s.v!=="sleep")return;const t=T0(q,.5)+n*.2,k=o.Q.slice();if(q.good){pose(o,t,"sitf");let bad=false;for(let x=t;x<q.te+.6&&!bad;x+=.1)bad=CK.clash(o,x,CK.at(o,x));if(bad)o.Q=k}
   F.pop(t+.1,["هااه؟!","كم الساعة؟!","خمس دقايق بس!"][(q.i+n)%3],{a:"head",c:o,dy:.9},"#ffe14d");n++})},
 wet(F,q){F.addFx("splash",q.ta+.1,q.te,{a:"feet",c:q.c},{s:.7});F.addFx("splash1",q.ta+.15,q.ta+1.4,{a:"feet",c:q.c},{s:.9});F.snd(q.ta+.1,"water");pop(F,q,.15,wd2("swim",q.i),"#7ff0ff")}}})();
/* why it did not hold, in a word: what he did, what went wrong */
const WHYBAD=[[/^(tape|wrap|sew|plug|close)$/,"انفك!"],[/^(tie|pull|hang|lift)$/,"انقطع!",/حبل|سلك|خيط|شماغ|rope/],[/^(cover|shade)$/,"طار الغطا!"],[/^(dry|wash|sweep|tidy|suck)$/,"رجعت تنكب!"],[/^(switch|connect|unplug|repair)$/,"طق الفيوز!"],
 [/^(pour|spray|fill|cool|extinguish)$/,"زاد الطين بلّة!"],[/^(put|insert|swap)$/,"ما تحمّل!"],[/^(hammer|hit|smash|cut|kick)$/,"انكسر!"],[/^(pull|push|lift|move|open|remove)$/,"رجع مكانه!"],[/^(blow)$/,"تنسّم!"]];
const OUT={saved:["انحلّت!","#3ddc84","#063d1e"],absurd_win:["انحلّت بالحظ!","#ffd23a","#4a3a06"],chaotic_fail:["خربت!","#ff4b5c","#3d060c"],backfire:["ارتدّت عليه!","#ff9a3a","#3d1c06"]};
/* the hit of the disaster: what bursts out when it happens */
function nature(st){return({burning:[["flare",1.15],["burst",.7,{col:0xff8a1e}]],exploded:[["flare",1.15],["burst",.7],["debris",1.5]],smoking:[["puff1",1.6,{col:0x8f8f98}]],
 spill:[["splash1",1.3]],leaking:[["splash1",1.3]],flooded:[["splash1",1.3],["wave1",1.3]],broken:[["debris",1.5],["spark1",.7]],stuck:[["puff1",1.6]],fallen:[["puff1",1.6,{col:0xcfc4b0}],["shock",.6]],
 flat:[["puff1",1.6,{col:0xd8d8d8}]],off:[["zap1",1]],frozen:[["sparkle",1.2,{cols:[0xbfe8ff,0xffffff]}]],ringing:[["shock",.6]],moving:[["puff1",1.6]],torn:[["shock",.6]],dirty:[["puff1",1.6,{col:0x6a4a2a}]],
 hot:[["flare",1.15]],jammed:[["spark1",.7]],empty:[["shock",.6]],melted:[["puff1",1.6,{col:0xd8d8d8}]],faint:[["shock",.6]],cry:[["shock",.6]],panic:[["shock",.6]],stuck_p:[["puff1",1.6]]}[st])||[["shock",.6]]}
/* how high a rider sits on its support while the support is in a given state (measured on the real model, no effects) */
function rideH(W,A,st){const S=A.sup;if(!S)return A.y||0;const I=S.I,c=I.ctx,keep=I.st;I.ctx=Object.assign({},c,{fx:null});I.set(st);const y=W.rideY(A);I.set(keep);I.ctx=c;return y}
/* ============ shared pieces ============ */
/* (a cake with candles on it: no flat place, yet a crown belongs right on its top, round the candles) */
function perch(W,A,at){const b=at||W.box(A),H=[];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<11){const y=W.topAt(A,b.x+i*.09,b.z+j*.09);if(y>.3)H.push(y)}if(H.length<20)return null;H.sort((p,q)=>p-q);const m=H[H.length>>1];return m>4.3||H.filter(y=>Math.abs(y-m)<.12).length<H.length*.45?null:{x:b.x,z:b.z,y:m}}
/* (the same, on the thing as it will be: the cake is back on its feet and the crown hops up to its top) */
function reseat(W,A,st,p,a){const I=A.I,g=I.g,c=I.ctx,keep=I.st,t0=I.t0,P=g.position.clone(),ry=g.rotation.y;let r=null;I.ctx=Object.assign({},c,{fx:null});try{I.set(st);g.position.set(p.x,p.y||0,p.z);g.rotation.y=a;r=perch(W,A,p)}catch(e){}I.set(keep);I.ctx=c;I.t0=t0;g.position.copy(P);g.rotation.y=ry;g.updateMatrixWorld(true);return r}
function Film(W,kind){const F={W,kind,cues:[],gear:[],items:[],fx:[],shots:[],caps:[],pops:[],bubs:[],tags:[],meter:[],sfx:[],slow:[],dim:[],flash:[],shk:[],patches:[],ropes:[],cards:[],tints:[],tracks:[],late:[],stamp:null,dur:0,hit:null,acted:1e9,hold:null};
 F.cueOf=A=>F.cues.find(c=>c.A===A);
 F.addFx=(kind,t0,t1,at,opt)=>{F.fx.push({kind,t0,t1,at,opt:opt||{}})};
 F.pop=(t,txt,at,col)=>F.pops.push({t,txt,at,col:col||"#ffe14d"});
 F.bub=(t0,t1,who,txt)=>{if(F.bubs.some(b=>b.who===who&&b.t1>t0&&b.t0<t1))return;F.bubs.push({t0,t1,who,txt})};
 F.snd=(t,n)=>F.sfx.push({t,n});
 return F}
/* the box of an actor seen from above, as a list of floor corners + its height (camera framing) */
function pts3(W,A){const B=W.box(A),out=[];for(const sx of[-1,1])for(const sz of[-1,1]){const x=B.x+sx*B.hx*B.c+sz*B.hz*B.s,z=B.z-sx*B.hx*B.s+sz*B.hz*B.c;out.push([x,B.y0,z],[x,B.y1,z])}const u=A.I.R&&A.I.R.tall;/* (what it sends up into the sky is part of the picture) */if(u&&A.st0===u[0])out.push([B.x-1.6,u[1],B.z],[B.x+1.6,u[1],B.z]);return out}
/* camera: where it stands to look at a point from (yaw: around y from the front, pitch: from above), at a distance */
/* a thing with whoever sits or stands on it (the dallah and the guest on it are one subject), and the middle of that */
function grpPts(W,A){const P=pts3(W,A);(A.riders||[]).forEach(r=>pts3(W,r).forEach(p=>P.push(p)));return P}
function grpC(P){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;P.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2])});return[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2]}
/* where a person's face is, in the pose he starts in (people here are 3.5 m tall; seated ones lower) */
function faceY(A){return WW.headY(A,A.st0)-.14}
function aim(l,yaw,pitch,dist,fov){const y=yaw*PI/180,p=pitch*PI/180;return{e:[l[0]+Math.sin(y)*Math.cos(p)*dist,l[1]+Math.sin(p)*dist,l[2]+Math.cos(y)*Math.cos(p)*dist],l:l.slice(),f:fov}}
/* distance that fits a set of points in the frame (16:9, vertical fov) */
function fitD(P,yaw,pitch,fov){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;P.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2])});
 const c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],yw=yaw*PI/180,ux=Math.cos(yw),uz=-Math.sin(yw);let hw=0,hh=(y1-y0)/2,dp=0;
 P.forEach(p=>{const dx=p[0]-c[0],dz=p[2]-c[2];hw=Math.max(hw,Math.abs(dx*ux+dz*uz));dp=Math.max(dp,Math.abs(dx*Math.sin(yw)+dz*Math.cos(yw)))});
 const tv=Math.tan(fov*PI/360),th=tv*16/9;return{c,d:Math.max(hw/th,hh/tv*1.08)+dp+.6}}
/* what a wide shot has to hold: the disaster, what belongs to it, and everybody (where they have moved to, if they have); any other thing
   only as long as it does not push the camera away, so the story fills the picture and not the tent beside it */
function castPts(W,more,moves){const f=W.focus,main=A=>A===f||A.core||A.per||A.ani||A.sup===f||(W.RES.calm[A.st0]||A.st0)!==A.st0,fb=W.box(f);let P=(more||[]).slice();
 W.A.filter(main).forEach(A=>{const m=(moves||[]).find(q=>q.A===A),dx=m?m.x-A.x:0,dz=m?m.z-A.z:0;pts3(W,A).forEach(p=>P.push([p[0]+dx,p[1],p[2]+dz]))});
 let d=fitD(P,0,20,34).d;W.A.filter(A=>!main(A)).sort((a,b)=>W.cdist(W.box(a),fb.x,fb.z)-W.cdist(W.box(b),fb.x,fb.z)).forEach(A=>{const Q=P.concat(pts3(W,A)),e=fitD(Q,0,20,34).d;if(e<=d*1.08){P=Q;d=e}});return P}
/* a shot must see its subject: the eye stands in no actor and nothing tall stands between it and what it looks at */
function blocked(W,s,skip){const [ex,ey,ez]=s.e,[lx,ly,lz]=s.l;for(const A of W.A){if(skip&&skip.includes(A))continue;const B=W.box(A,.05);
 for(let k=0;k<=24;k++){const u=k/24*.92,x=ex+(lx-ex)*u,y=ey+(ly-ey)*u,z=ez+(lz-ez)*u;if(y>B.y0&&y<B.y1&&W.cdist(B,x,z)<0)return A}}
 if(W.env.indoor&&(Math.abs(ex)>14.5||ez<-6.5)||W.env.wall!=null&&ez<W.env.wall+.5)return 1;return null}
function goodShot(W,l,yaw,pitch,dist,fov,skip){
 // a shot that would need the camera far back (something tall, or a crowd) uses a wider lens instead: the same framing from 15 m at most
 if(dist>15){const tv=Math.tan(fov*PI/360),f2=Math.min(48,2*Math.atan(tv*dist/15)*180/PI);dist=dist*tv/Math.tan(f2*PI/360);fov=f2}
 for(const dy of[0,18,-18,32,-32,48,-48])for(const dp of[0,12,24]){const s=aim(l,yaw+dy,Math.min(56,pitch+dp),dist,fov);if(!blocked(W,s,skip))return s}
 // still blocked: closer in (a wider lens keeps the framing), never a bird's-eye view from the rafters
 for(const k of[.78,.6])for(const dy of[0,24,-24,44,-44])for(const dp of[0,14]){const f2=Math.min(52,2*Math.atan(Math.tan(fov*PI/360)/k)*180/PI),s=aim(l,yaw+dy,Math.min(56,pitch+dp),dist*k,f2);if(!blocked(W,s,skip))return s}
 return aim(l,yaw,Math.min(50,pitch+24),dist*.8,fov)}
/* does the line from the lens at E to the point K pass through the box q (its first .3 m and its last .12 m aside)? */
function through(q,E,K){const len=Math.hypot(K[0]-E[0],K[1]-E[1],K[2]-E[2]);if(len<.7)return false;const ax=E[0]-q.x,az=E[2]-q.z,bx=K[0]-q.x,bz=K[2]-q.z,u0=ax*q.c-az*q.s,v0=ax*q.s+az*q.c,u1=bx*q.c-bz*q.s,v1=bx*q.s+bz*q.c;let t0=.3/len,t1=1-.12/len;
 for(const [o,d,lo,hi] of[[u0,u1-u0,-q.hx,q.hx],[v0,v1-v0,-q.hz,q.hz],[E[1],K[1]-E[1],q.y0,q.y1]]){if(Math.abs(d)<1e-9){if(o<lo||o>hi)return false;continue}let a=(lo-o)/d,b=(hi-o)/d;if(a>b){const w=a;a=b;b=w}t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false}return true}
/* the shot of everybody at once (P: what it frames): of all the sides the lens could stand on, the one from which the fewest faces, his first of
   all, are hidden by somebody or something as they really stand at that moment, from as low as can be */
function groupShot(F,W,hc,t,P,yaw,pitch,k,fov,only){const CK=mkCheck(F,W),f=W.focus,L=[],K=[];
 F.cues.forEach(c=>{const A=c.A;if(W.FLAT.test(A.k)||A.board)return;const b=CK.at(c,t);if(!b||!b.length)return;L.push({c,b});const p=posAt(c,t),h=A.I.h*A.I.g.scale.x,me=c===hc;
  if(A===f){const B=b.reduce((o,q)=>({y0:Math.min(o.y0,q.y0),y1:Math.max(o.y1,q.y1)}),{y0:9,y1:0});K.push([c,[p.x,Math.max(B.y0+.1,B.y1-.12),p.z],.16],[c,[p.x,(B.y0+B.y1)/2,p.z],.12])}
  if(A.per&&(me||!only))K.push([c,[p.x,(p.y||0)+(A.sup||/^(faint|sleep|sit)$/.test((stepAt(c.Q,t)||{}).v)?h*.5:h*.87),p.z],me?.5:.17]);if(me)K.push([c,[p.x,(p.y||0)+h*.55,p.z],.2]);else if(A.ani&&!only)K.push([c,[p.x,(p.y||0)+h*.6,p.z],.08])});
 let best=null;for(const pt of[pitch,pitch+7,pitch+15])for(const dy of[0,9,-9,18,-18,28,-28,40,-40,54,-54]){const y=yaw+dy,g=fitD(P,y,pt,fov),d=Math.min(15,Math.max(5.4,g.d*k)),s=aim([g.c[0],Math.min(g.c[1],2.6),g.c[2]],y,pt,d,g.d*k>15?Math.min(48,2*Math.atan(Math.tan(fov*PI/360)*g.d*k/15)*180/PI):fov),[ex,ey,ez]=s.e;
  let q=Math.abs(dy)*.0022+(pt-pitch)*.009;if(W.env.indoor&&(Math.abs(ex)>14.5||ez<-6.5||ey>9.2)||W.env.wall!=null&&ez<W.env.wall+.5)q+=2;if(ez<1.5)q+=.3;
  for(const o of L)if(o.b.some(b=>ey>b.y0-.5&&ey<b.y1+.5&&W.cdist(b,ex,ez)<.8))q+=1;
  for(const [c,p,w] of K)if(L.some(o=>o.c!==c&&o.b.some(b=>through(b,s.e,p))))q+=w;
  if(!best||q<best.q-1e-6)best={q,y,pt,s,g}}
 return best}
/* the shot of somebody doing something to something: of all the sides the lens could stand on, the one from which his head, his chest and his
   hands, and what he is doing it to, are least hidden by anybody or anything as they really are at that moment, and his face is most toward
   us. q: how much is still hidden from there (0: nothing), which also tells how good the place he does it from is */
function actShot(F,W,c,T,t,P,yw,low,mn){const CK=mkCheck(F,W),A=c.A,p=posAt(c,t),hy=yawAt(c,t),h=A.I.h*A.I.g.scale.x,me=CK.at(c,t),K=[];
 let hx=p.x+Math.sin(hy)*.5,hz=p.z+Math.cos(hy)*.5,hY=(p.y||0)+h*.55,far=0;for(const q of me){const dx=q.x-p.x,dz=q.z-p.z,d=dx*Math.sin(hy)+dz*Math.cos(hy)+q.hz;if(q.y0>.8&&d>far){far=d;hx=q.x+Math.sin(hy)*q.hz*.6;hz=q.z+Math.cos(hy)*q.hz*.6;hY=(q.y0+q.y1)/2}}
 K.push([[p.x,(p.y||0)+h*.87,p.z],.3,1],[[p.x,(p.y||0)+h*.64,p.z],.16,1],[[p.x,(p.y||0)+h*.42,p.z],.08,1],[[hx,hY,hz],.16,1]);
 if(T&&T!==A){const B=W.box(T);K.push([[B.x,B.y1-.05,B.z],.12,0],[[B.x,(B.y0+B.y1)/2,B.z],.1,0],[[(B.x*2+p.x)/3,cl(hY,B.y0,B.y1),(B.z*2+p.z)/3],.08,0])}
 const near=T?[T].concat(T.sup||[],T.riders):[],own=T?near.flatMap(B=>{const d=F.cueOf(B);return d?CK.at(d,t):[]}):[],oth=F.cues.filter(d=>d!==c&&!near.includes(d.A)&&!W.FLAT.test(d.A.k)&&!d.A.board).flatMap(d=>CK.at(d,t)||[]);
 let best=null;for(const pt of[14,26])for(const dy of[0,12,-12,24,-24,36,-36,50,-50,66,-66]){const y=yw+dy;if(Math.abs(y)>62)continue;const fd=fitD(P,y,14,32),l=[fd.c[0],low(fd.c[1]),fd.c[2]],s=aim(l,y,pt,Math.max(mn||5.4,fd.d*1.1),32);
  let q=Math.abs(dy)*.0016+(pt>14?.03:0)+(blocked(W,s,near.concat(A))?.4:0);const back=Math.abs(angL(0,hy-y*PI/180,1))*180/PI;q+=Math.max(0,back-95)/85*.26;
  for(const [k,w,m] of K)if(oth.some(b=>through(b,s.e,k))||(m?own:me).some(b=>through(b,s.e,k)))q+=w;
  if(!best||q<best.q-1e-6)best={q,y,fd,s,pt}}
 return best}
/* the shot of one face: from where it is looking, as long as nobody stands in the picture in front of it (the hero least of all: O is
   everyone else, where they are then); he turns a little toward us for it, if he has the room (turn) */
/* (a head that hangs down is taken from lower: we want his face, not the top of his hat) */
const BENT={hide:-16,cry:-9,cough:-10,shiver:-3,eat:-3};
function faceShot(F,W,A,t,O,ly,dist,pitch,turn,lead){const c=F.cueOf(A),p=posAt(c,t),qv=(stepAt(c.Q,t+.4)||{}).v;if(BENT[qv]!=null&&!A.sup)pitch=Math.max(BENT[qv],Math.atan2(.3-ly,dist)*180/PI);const a=angL(0,yawAt(c,t),1),a1=cl(a*180/PI,-90,90),L=[p.x,ly,p.z];let best=null,bc=1e9,by=0,bd=dist,bf=30;
 // (from close by with a wider lens too: the same picture, taken from between him and whoever stands in front of him)
 for(const [ds,fv,far] of[[dist,30,0],[dist*.8,37,.14],[dist*.66,44,.32]]){const th=Math.tan(fv*PI/360)*16/9;for(let j=-6;j<=6;j++){const yy=j*12,s=aim(L,yy,pitch,ds,fv),fx=-Math.sin(yy*PI/180),fz=-Math.cos(yy*PI/180);let k=far+Math.abs(yy-a1*.6)*.012+Math.abs(yy)*.003;if(blocked(W,s,[A]))k+=9;
  for(const B of W.A){if(B===A||B.per||B.ani)continue;const d=W.cdist(W.box(B),s.e[0],s.e[2]);if(d<1.9&&W.box(B).y1>ly-1.6)k+=(1.9-d)*1.5}
  // (how much of the picture's width each of the others takes, and whether they stand nearer to the lens than he does)
  for(const o of O){if(o.x===p.x&&o.z===p.z)continue;const dx=o.x-s.e[0],dz=o.z-s.e[2],d=dx*fx+dz*fz,l=dx*fz-dz*fx,h=d*th;if(Math.hypot(dx,dz)<1.5){k+=5;continue}if(d<.3)continue;
   const c2=Math.max(0,Math.min(h,l+.85)-Math.max(-h,l-.85))/(2*h);k+=c2*(d<ds-.4?d<2.8?9:5:1)}
  if(k<bc){bc=k;best=s;by=yy;bd=ds;bf=fv}}}
 if(turn)gaze(c,t-(lead||0),angL(0,by*PI/180+cl(angL(0,a-by*PI/180,1),-turn,turn),1),.34);   // (lead: he turns before the cut to him, not after it)
 return{s:best,e:aim(L,by,pitch,bd*.92,bf),y:by,k:bc,w:Math.abs(angL(0,yawAt(c,t+.4)-by*PI/180,1))}}
/* ============ every pose checked at its moment ============
   A pose that would put an arm or a leg into somebody or something at that moment (where everyone really is then, in the pose
   they really have then) is replaced by a narrower one of the same feeling: shocked → crying, cheering → clapping, ... */
const FALL={ouch:["cry","shocked","stand"],open:["give","stand"],stiff:["stand"],hugk:["sitf","stand"],give:["stand"],sitf:["oops","stand"],faint:["sitf","stand"],sleep:["sitf","stand"],shocked:["cry","angry","sweat","stand"],panic:["sweat","cry","stand"],cheer:["clap","laugh","stand"],clap:["laugh","stand"],kick:["angry","stand"],
 wave:["phone","stand"],hop:["stand"],film:["phone","stand"],point:["angry","stand"],laugh:["stand"],dance:["clap","stand"],hammer:["angry","stand"],angry:["stand"],
 seek:["look","stand"],wait:["stand"],talk:["give","stand"],sorry:["pray","stand"],hug:["give","clap","stand"],bite:["shout","stand"],write:["read","stand"],stop:["push","stand"],whistle:["phone","stand"],ears:["oops","stand"],fly:["float","stand"],swim:["sitf","stand"],crawl:["sitf","stand"],
 breathe:["pray","stand"],smell:["give","stand"],think:["phone","stand"],ride:["cheer","stand"],sew:["tie","stand"],tickle:["give","stand"],look:["point","stand"],
 cry:["stand"],sweat:["stand"],phone:["stand"],spin:["stand"],shout:["stand"],oops:["stand"],hide:["stand"],cough:["stand"],shiver:["stand"],sing:["stand"],scare:["shout","stand"]};
/* the checker: where every actor's real body is at any moment (a person in its pose or on its way between two poses, an animal in its mood,
   a thing in its state or morphing between two) and whether one of them touches another */
// something lying flat on the floor (a rug, a puddle, a melted shoe) is stepped on, not bumped into
const FLAT0=sl=>sl.length>0&&sl.every(q=>q.y1<=.16);
function mkCheck(F,W){const H=W.hero&&W.hero.A,cues=F.cues,nm=(A,v,y)=>v==="sit"&&!A.sup&&!(y>.05)?"sitf":v;
 const place0=(sl,p,a)=>sl.map((b,k)=>b?Object.assign(W.obbR(b,p.x,p.z,a,0,p.y),{k}):null).filter(Boolean);
 // (somebody up on a ladder that is slipping rocks sideways with it, the higher the more)
 const rocks=(c,t,y)=>{const S=c.A.sup;if(!S||c.off&&t>=c.offT-.3)return 0;const q=cues.find(d=>d.A===S),k=q&&stepAt(q.S,t);return(k?k.v:S.st0)==="shaking"?S.I.R&&S.I.R.slip?.14+y*.075:.08:0};
 // where an actor is at t, as slabs: a person in its pose (or on the way between two poses), a thing in its state
 const at=(c,t,v,from,f)=>{const r0=W.raw;W.raw=1;try{return at1(c,t,v,from,f)}finally{W.raw=r0}},at1=(c,t,v,from,f)=>{if(c.on&&(t<c.on[0]||t>c.on[1])||c.hid&&c.hid.some(h=>t>=h[0]&&t<h[1]))return[];/* (not in the set then) */const A=c.A,p=posAt(c,t),a=yawAt(c,t),tf=tfAt(c,t),cw=c.cut&&t>=c.cut.t?c.cut.w:0,place=(sl,p,a)=>place0((q=>cw?q.map(b=>b&&Object.assign({},b,{x0:b.x0-cw,x1:b.x1+cw})):q)(tf?tfSl(sl,tf).sl:sl),p,a);/* (in two halves: that much wider) */if(c.skin&&t>=c.skin.t)return place(c.skin.A.sl,p,a);if(A.ani){const q=stepAt(c.Q,t);return place(W.stateSl(A,q?q.v:A.st0),p,a)}
  if(A.per){if(v==null){const Q=c.Q;let i=0;for(let j=0;j<Q.length;j++){if(Q[j].t<=t)i=j;else break}const q=Q[i];v=q.v;if(i>0&&t-q.t<.32){from=Q[i-1].v;f=(t-q.t)/.32}}
   A.I.R.seat=W.seatOf(A,p.y);v=nm(A,v,p.y);const sl=from!=null&&f!=null&&f<1?W.blendSl(A.I,nm(A,from,p.y),v):W.poseSl(A.I,v);const r=A.sup?rocks(c,t,p.y):0,o=place(sl,p,a);if(r){const ax=Math.abs(Math.cos(a-A.sup.yaw))>.7;o.forEach(q=>{if(ax){q.hx+=r;q.hz+=.05}else{q.hz+=r;q.hx+=.05}})}return o}
  const S=c.S;let si=-1;for(let j=0;j<S.length;j++){if(S[j].t<=t)si=j;else break}const st=si>=0?S[si].v:A.st0;
  if(si>0&&S[si].md>0&&t-S[si].t<S[si].md+.1&&S[si-1].v!==st)return place(W.morphSl(A,S[si-1].v,st),p,a).concat(place(W.stateSl(A,st),p,a),place(W.stateSl(A,S[si-1].v),p,a));
  return place(W.stateSl(A,st),p,a)};
 // a rider and its seat (or two riders of one seat) are one thing until the rider has jumped off
 const offd=(c,t)=>c.off&&t>=c.offT-.12,skip=(c,d,t)=>{const a=c.A,b=d.A;if(W.FLAT.test(a.k)||W.FLAT.test(b.k))return true;
  if(c.engT&&c.eng&&t>=c.eng[0]&&t<=c.eng[1]&&c.engT.includes(b)||d.engT&&d.eng&&t>=d.eng[0]&&t<=d.eng[1]&&d.engT.includes(a)||near(c,b,t)||near(d,a,t))return true;
  if(a.gear||b.gear){const g=a.gear?c:d,o=a.gear?b:a;if(o===H&&(g.A.board||g.eng&&t>=g.eng[0]&&t<=g.eng[1]))return true}
  return a.sup===b&&!offd(c,t)||b.sup===a&&!offd(d,t)||!!a.sup&&a.sup===b.sup&&!offd(c,t)&&!offd(d,t)};
 const clash=(c,t,me,strict,soft,lax)=>{if(!me)return false;for(const d of cues){if(d===c||skip(c,d,t))continue;
   if((c.A===H||d.A===H)&&!(strict&&(d.A===strict||c.A===strict))){const hp=posAt(c.A===H?c:d,t),o=c.A===H?d.A:c.A;if(hp.y>.05&&!o.per&&W.cdist(W.box(o),hp.x,hp.z)<.3)continue}
   const o=at(d,t);if(!o||FLAT0(o)||FLAT0(me))continue;const m=W.sepA(null,null,0,0,me,o);if(m&&m.o>(lax||.05)){if(soft&&d.A.per&&!d.A.sup){const q=stepAt(d.Q,t);if(q&&!/^(stand|walk|run|sit|sitf|faint|sleep|stuck)$/.test(q.v)){const m2=W.sepA(null,null,0,0,me,at(d,t,"stand"));if(!m2||m2.o<=.05)continue}}return d.A.k||true}}return false};
 return{H,cues,nm,at,clash}}
function legalize(F,W){const T1=F.dur>1e8?F.acted+4:F.dur,CK=mkCheck(F,W),{H,cues,nm,at}=CK;
 // the hero does what the plan says: in the first pass, somebody who is only in his way because of a gesture of theirs does not
 // change what HE does — it is they who hold back (their own turn comes after his)
 let soft=true;const clash=(c,t,me)=>CK.clash(c,t,me,null,soft&&c.A===H);
 // a pose v held from t0 to tn, blending in from prev (the way out is the next key's own way in: that key is judged on its turn)
 // (every tenth of a second, the whole time it is held: somebody turning round next to him sweeps past in a fifth of a second)
 const ok=(c,v,t0,tn,prev)=>{for(const f of[.12,.3,.5,.7,.9])if(prev!=null&&CK.clash(c,t0+f*.32,at(c,t0+f*.32,v,prev,f),null,soft&&c.A===H,W.hero?0:.16))return false;/* (a sleeve that sweeps past in a tenth of a second) */
  for(let t=t0+.02;t<Math.min(tn,t0+40);t+=.1)if(clash(c,t,at(c,t,v)))return false;
  return!clash(c,tn-.02,at(c,tn-.02,v))};
 // how often it touches anything (for when nothing at all is clean: the least of it)
 const cnt=(c,v,t0,tn,prev)=>{let n=0;for(let t=t0+.02;t<Math.min(tn,t0+40);t+=.1)if(clash(c,t,at(c,t,v)))n++;for(const f of[.12,.3,.5,.7,.9])if(prev!=null&&clash(c,t0+f*.32,at(c,t0+f*.32,v,prev,f)))n++;return n};
 // from an earlier key on, he just stands (or sits) there: the first key back from which that is clean all the way to tn
 const calm=(c,i,v,tn)=>{const Q=c.Q;for(let j=i-1;j>=0;j--){if(/^(walk|run|faint|sleep|stuck)$/.test(Q[j].v)||Q[j].lock)return false;if(ok(c,v,Q[j].t,tn,j?Q[j-1].v:null)){for(let q=j;q<=i;q++)Q[q].v=v;return true}}return false};
 const order=cues.filter(c=>c.A===H).concat(cues.filter(c=>c.A!==H));
 for(let pass=0;pass<2;pass++)for(const c of order){soft=!pass;if(!c.A.per)continue;const Q=c.Q;
  if(c.A.sup&&!c.off)continue;
  for(let i=0;i<Q.length;i++){const k=Q[i];if(k.lock)continue;
   if(/^(walk|run|stand|sit|stuck)$/.test(k.v)||k.v==="sitf"&&c.A!==H){// a plain pose: only the way into it (getting up off the floor sweeps the legs) — if that would touch something, he stays as he was
    const prev=i?Q[i-1].v:null;if(prev&&c.A!==H&&!/^(walk|run)$/.test(k.v)&&!/^(walk|run|stand)$/.test(prev)&&nm(c.A,prev,0)!==nm(c.A,k.v,0)){
     // (only if staying as he was is itself clean all the way to the next key; else whichever of the two touches least)
     for(const f of[.12,.3,.5,.7,.9]){const tt=k.t+f*.32;if(clash(c,tt,at(c,tt,k.v,prev,f))){const tn=i+1<Q.length?Q[i+1].t:T1,pp=i>1?Q[i-2].v:null;let mv=false;
      if(ok(c,prev,k.t,tn,null)){k.v=prev;break}
      for(const dt of[-.3,-.6,-.9,-1.2,.3,.6,.9]){const t1=k.t+dt;if(t1<Q[i-1].t+.35||t1>tn-.4)continue;if(ok(c,k.v,t1,tn,prev)&&(dt<0||ok(c,prev,Q[i-1].t,t1,pp))){k.t=t1;mv=true;break}}
      if(!mv&&calm(c,i,k.v,tn))break;
      if(!mv&&cnt(c,prev,k.t,tn,null)<cnt(c,k.v,k.t,tn,prev))k.v=prev;break}}}
    continue}if(c.A===H&&!/^(cheer|oops|panic|clap|laugh|hop|give|point|sitf)$/.test(k.v))continue;
   const tn=i+1<Q.length?Q[i+1].t:T1,prev=i?Q[i-1].v:null,next=i+1<Q.length?Q[i+1].v:null,chain=[k.v].concat(/_k$/.test(k.v)?[k.v.slice(0,-2)]:[],FALL[k.v.replace(/_k$/,"")]||["stand"]);
   // the plainest one (standing) is checked too — on its way in: if even that would touch somebody, he keeps what he was doing
   const intoOk=v=>{if(!prev||/^(walk|run|stand)$/.test(prev)||c.A===H)return true;for(const f of[.12,.3,.5,.7,.9]){const tt=k.t+f*.32;if(clash(c,tt,at(c,tt,v,prev,f)))return false}return true};
   let done=false;for(const v of chain){if(v==="stand"?intoOk(v):ok(c,v,k.t,tn,prev)){k.v=v;done=true;break}}
   // the same change a moment sooner or later: when it is the way into it that touches (he drops his hands just before the
   // hero gets up off the floor next to him, not as he does), it is the moment that is wrong, not the pose
   if(!done&&prev&&c.A!==H){const lo=Q[i-1].t+.4,hi=tn-.5;
    sh:for(const dt of[-.3,.3,-.6,.6,-.9,.9,-1.3,1.3,-1.8,1.8,2.4]){const t1=k.t+dt;if(t1<lo||t1>hi)continue;
     if(dt>0&&!ok(c,prev,k.t,t1,null))continue;// (later: what he was doing has to be clean until then)
     for(const v of chain)if(ok(c,v,t1,tn,prev)){k.t=t1;k.v=v;done=true;break sh}}}
   // even the way out of what he was doing would touch: then he never did it, and has been standing there since the gesture before
   if(!done&&prev&&c.A!==H)done=calm(c,i,"stand",tn);
   // nothing new is clean: he stays as he was, if THAT is clean the whole time; else whatever touches the least
   if(!done&&prev){if(ok(c,prev,k.t,tn,null))k.v=prev;else{let bv=prev,bn=cnt(c,prev,k.t,tn,null);for(const v of chain){const n=cnt(c,v,k.t,tn,prev);if(n<bn){bn=n;bv=v}}k.v=bv}}}}
 return F}
/* what is on his clothes: it is there from t on (v: is it there already); links: the cloth on his head is caught on a nail */
function stains(F,W,t,v){W.A.forEach(A=>{if(A.I.R&&A.I.R.stain)F.tracks.push({A,k:"stain",L:v?[[0,1],[t,1],[t+.7,0]]:[[0,0],[t,0],[t+.35,1]]})})}
function links(F,W,t){W.A.forEach(A=>{const B=A.o.link!=null&&W.A.find(b=>b.i===A.o.link);if(!B)return;const b=W.box(B);F.ropes.push({t0:t,t1:1e9,a:{A,on:"head",lo:[0,.28,-.4]},b:{A:B,on:"model",w:[b.x,b.y1-.1,b.z],tk:0},g0:1,cloth:1,link:1,sl:[[0,.16]]})})}
/* ============ THE DISASTER (intro) ============ */
function intro(W,sc,opt){opt=opt||{};WW=W;const F=(FF=Film(W,"intro")),R=W.RES,f=W.focus,h0=hsh(sc&&sc.t);
 const CZ=CAUSE.split(W.spec.beats),hit=CAUSE.hitAt(CZ.pre);F.hit=hit;
 const cast=W.A.map(A=>{const st=A.st0,calm=A.per?(A.sup&&!A.at?"sit":(R.calm[st]||(st==="sit"?"sitf":"stand"))):A.ani?"idle":(R.calm[st]||st),c=cue(A,A.x,A.z,A.yaw,A.per?(A.sup&&!A.at?(st==="sitf"?"sitf":"sit"):calm==="sit"?"sitf":calm):A.ani?(st==="sleep"?"sleep":"idle"):calm,A.y);
  if(!A.per&&!A.ani)state(c,0,calm,0);else if(A.per&&st==="stuck")state(c,0,"stand",0);F.cues.push(c);return c});
 // what leads up to it (cine3d-cause.js): who comes from where, what falls off what
 const who=k=>k==="focus"?f:/^\d+$/.test(k)?W.A.find(A=>A.i===+k)||null:W.A.find(A=>A.k===k)||W.A.find(A=>A.fam===k)||null,CX=CAUSE.run({W,F,hit,who,walk,pose,face,mkCheck},CZ.pre),hf=CX.land.has(f)?CX.land.get(f):hit;
 // the disaster happens to the focus (and to whatever shares its trouble) at once; the people around react one after the other
 const fc=F.cueOf(f),bad=W.A.filter(A=>!A.per&&!A.ani&&A.st0!==(R.calm[A.st0]||A.st0));
 bad.forEach((A,i)=>{const c=F.cueOf(A),ld=CX.land.get(A);state(c,ld!=null?ld:hf+(A===f?0:.18+i*.12),A.st0,ld!=null?.22:A===f?.7:.5)});
 if((f.per||f.ani)&&!CX.busy.has(f)){pose(fc,hit,f.per?(f.st0==="sit"&&!f.sup?"sitf":f.st0):f.st0);if(f.per&&f.st0==="stuck")state(fc,hit,"stuck",.6)}
 // a power cut: the lights go out with a flicker
 if(W.dark){F.dim=[[0,0],[hit-.05,0],[hit,.85],[hit+.08,.2],[hit+.16,1]]}
 const fp=W.box(f),fTop=fp.y1,fC=[fp.x,Math.max(.6,fTop*.55),fp.z];
 (!f.per&&f.st0==="exploded"&&f.I.R&&f.I.R.pop?f.I.R.pop.map((u,i)=>["burst",.5,{col:[0xff4b5c,0xffd23a,0x3a86ff,0x3ddc84,0xb38bff][i],s:.55}]).slice(0,3):nature(f.per?(f.st0==="stuck"?"stuck_p":f.st0):f.st0)).forEach(([k,d,o])=>F.addFx(k,hf,hf+d,{a:"world",p:[fp.x,k==="puff1"||k==="splash1"||k==="shock"?Math.max(.2,fp.y0+.1):Math.max(.4,fp.y0+(fTop-fp.y0)*.6),fp.z]},Object.assign({s:cl(Math.max(fp.hx,fp.hz)*.45,.5,1.2)},k==="debris"&&f.I.R&&f.I.R.c!=null?{col:f.I.R.c}:null,o||{})));
 if(!f.per&&f.st0==="exploded"&&f.I.R&&f.I.R.pop){f.I.R.pop.forEach(u=>F.snd(hit+u,"snap"));F.shk.push([hit,.3,.4])}else{F.snd(hf,/burning|exploded|broken|fallen/.test(f.st0)?"boom":"snap");F.shk.push([hf,.35,.7]);F.flash.push([hf,.35])}
 W.A.forEach(A=>{const ld=CX.land.get(A);if(ld==null||A===f)return;nature(A.st0).slice(0,1).forEach(([k,d,o])=>F.addFx(k,ld,ld+d,{a:"world",p:[A.x,(A.y||0)+.3,A.z]},Object.assign({s:.6},o||{})));F.snd(ld,"snap")});
 stains(F,W,hf+.05,0);links(F,W,hit)
 // the people: each reacts in turn (the scene's own beats first, if it has any)
 const ppl=W.A.filter(A=>(A.per||A.ani)&&A!==f);let tr=hf+.35;
 ppl.forEach((A,i)=>{const c=F.cueOf(A),st=A.st0;if(CX.busy.has(A))return;if(c.at!=null){if(A.per)pose(c,Math.max(c.at-.2,tr+i*.28),st==="sit"&&!A.sup?"sitf":st);return}if(A.per){const p=st==="sit"&&!A.sup?"sitf":st;pose(c,tr+i*.28,i===0&&st!=="faint"&&st!=="sleep"?"shocked":p);if(i===0&&p!=="shocked")pose(c,tr+i*.28+.7,p);if(st==="stuck")state(c,tr+i*.28,"stuck",.5)}else pose(c,tr+i*.28,st)});
 let tb=hf+.9+CX.late;const beats=CZ.post,only=ppl.filter(A=>A.per&&!/^(sleep|faint)$/.test(A.st0));
 const moved=new Set();
 beats.slice(0,8).forEach(b=>{const par=b[0]==="&";if(par)b=b.slice(1).trim();const m=b.match(/^(\S+)\s+(\S+)\s*(.*)$/);if(!m)return;const A=who(m[1]),c=A&&F.cueOf(A);if(!c)return;
  if(!CX.go&&only.length===1&&only[0]===A&&/^(go|kick|hammer|chase|run)$/.test(m[2]))tb=Math.max(tb,(only[0]===A&&c.at||0)+1.72,hf+3.12);   // (alone there: his close shot first, then he goes and does it)
  const t=par?Math.max(hf+.9,tb-.8):tb,v=m[2],arg=m[3].trim();let end=t+.95;
  if(v==="say"){const s=(arg.match(/«([^»]+)»/)||[,arg])[1];if(s)F.bub(t,t+1.6,A,s.slice(0,40));if(!par)tb=end;return}
  const T=who(arg.replace(/«.*»/,"").trim()),p0=posAt(c,t),here={x:p0.x,z:p0.z},near=T&&T!==A&&W.cdist(W.box(T),p0.x,p0.z)<1.3;
  const goTo=(to,gait,sp)=>{const pts=W.path(here,to,[A])||null;if(!pts)return t;moved.add(c);const te=walk(c,t,pts,sp,gait);pose(c,te,"stand");if(T)face(c,te,Math.atan2(T.x-to.x,T.z-to.z),.3);return te+.3};
  if(A.per&&T&&T!==A&&!A.sup&&(v==="go"||(v==="kick"||v==="hammer")&&!near)){const s=W.spot(T,{d:.3,from:here,ign:[A]});if(!s.far)end=goTo(s,"walk",2.4)}
  if(v==="chase"&&T&&T!==A&&!T.sup&&!A.sup){const tc2=F.cueOf(T),q0=posAt(tc2,t),dir=q0.x>=p0.x?1:-1,dest={x:cl(q0.x+dir*7,-8.8,8.8),z:W.ST.lane};
   // the one chased runs AWAY from the chaser, along the front; no room that way: they only act it out where they are
   if(Math.abs(dest.x-q0.x)>2.5&&W.free(dest.x,dest.z,.5,[T])){const pt=W.path({x:q0.x,z:q0.z},dest,[T]);if(pt){moved.add(tc2);const te=walk(tc2,t,pt,4.2,T.per?"run":"run");pose(tc2,te,T.per?"panic":"idle");
     // the chaser stops short of the one it chased: its own front (an animal's snout is a metre ahead of it) and the other's back, and a gap
     const ext=(X,front)=>X.fp?X.ani?(front?X.fp.x1:-X.fp.x0):Math.max(X.fp.z1,-X.fp.z0,.45)+.35:.9,gp=cl(ext(A,1)+ext(T,0)+.45,2.2,4.5),d2={x:dest.x-dir*gp,z:dest.z};const pa=W.path(here,d2,[A]);if(pa){moved.add(c);const ta=walk(c,t+.35,pa,4,A.per?"run":"run");pose(c,ta,A.per?"angry":"angry");face(c,ta,dir>0?PI/2:-PI/2,.3);end=Math.max(te,ta)+.3}}}}
  else if(v==="run"&&A.ani&&!A.sup){const dir=A.x<W.focus.x?-1:1,gx=s=>cl(A.x+s*4.4,-8.8,8.8),dest={x:gx(dir),z:W.ST.lane};/* (far enough to have got away, near enough to stay in the picture) */const slim=A.fp?Math.max(.4,(A.fp.z1-A.fp.z0)/2+.08):0;const D=[dest,{x:gx(-dir),z:dest.z}].find(q=>W.free(q.x,q.z,.6,[A])&&(q.pa=W.path(here,q,[A])||slim&&slim<W.ST.r&&W.path(here,q,[A],slim)));if(D){moved.add(c);end=walk(c,t,D.pa,4.2,"run")+.2;pose(c,end,"idle")}}
  else{if(T&&T!==A&&/^(point|film|angry|shout|kick|hammer|pull|push|reach|lift|look)$/.test(v))(A.per?gaze:face)(c,Math.max(t,end-.95),Math.atan2(T.x-posAt(c,end).x,T.z-posAt(c,end).z),.3,v);
   const tt=Math.max(t,end-.95);if(A.per&&A.sup&&!A.at&&!/^(sit|sitf|sleep)$/.test(v))return void(par||(tb=end));if(A.per)pose(c,tt,v==="go"?"point":v==="run"?"panic":v==="chase"?"angry":v);else if(A.ani)pose(c,tt,v==="chase"||v==="run"?"angry":v)}
  if(!par)tb=end});
 F.moves=[...moved].map(c=>{const p=lastP(c);return{A:c.A,x:p.x,z:p.z,yaw:c.Y[c.Y.length-1].v}});
 // whatever rides on a thing goes up or down with it as it changes (the guest on the dallah drops when it tips over)
 W.A.filter(A=>A.sup&&(!A.at||A.sup.I.R.floorY)&&F.cueOf(A).P.length<2).forEach(A=>{const c=F.cueOf(A),S=A.sup,calm=R.calm[S.st0]||S.st0;if(calm===S.st0)return;const y0=rideH(W,A,calm),y1=A.y;c.P[0].y=y0;const ts=hf+(S===f?0:.18);c.P.push({t:ts,x:c.P[0].x,z:c.P[0].z,y:y0});c.P.push({t:ts+(A.at?.9:.6),x:c.P[0].x,z:c.P[0].z,y:y1,ez:1})});
 F.acted=Math.max(hf+3.4,tb+1.2);
 /* camera: establishing → the hit (push in, shake) → reactions → back out, then a slow drift while everyone waits */
 const all=[];W.A.forEach(A=>pts3(W,A).forEach(p=>all.push(p)));const yaw0=((h0%13)-6)*1.2,fit0=fitD(all,yaw0,20,34),fit=fitD(castPts(W),yaw0,20,34),fin=fitD(castPts(W,null,F.moves),yaw0,20,34);
 const own=[f].concat(f.riders||[],f.sup||[]),/* (what it is all about cannot be in the way of a wide shot) */
  est0=goodShot(W,[fit0.c[0],fit0.c[1]*.7,fit0.c[2]],yaw0-6,24,fit0.d*1.06,34,own),est1=goodShot(W,[fit.c[0],fit.c[1]*.7,fit.c[2]],yaw0,20,fit.d,34,own);
 const tl=hit-CX.lead,came=only.length===1&&F.cueOf(only[0]).at||0,th=Math.max(hf+1.7,came?Math.min(came+.3,hf+3.8):0);/* (the close-up: from when until when; the one who got out to look at it is seen when he has got there, not on his way) */
 if(CX.go){// (it drives off: the whole street, from where it stood to where it goes)
  const c=CX.go,Q=castPts(W);for(const k of c.P)pts3(W,c.A).forEach(p=>Q.push([p[0]+k.x-c.A.x,p[1],p[2]+k.z-c.A.z]));const g=fitD(Q,yaw0,18,34),s0=goodShot(W,[g.c[0],g.c[1]*.7,g.c[2]],yaw0-4,20,g.d*1.04,34,own),s1=goodShot(W,[g.c[0],g.c[1]*.7,g.c[2]],yaw0+2,17,g.d*.96,34,own);F.shots.push({t0:0,t1:hit+CX.late*.92,a:s0,b:s1})}
 else F.shots.push({t0:0,t1:tl,a:est0,b:est1});
 // (somebody lying on the floor is looked at from above: from low down he seems to float)
 const LIE=A=>A.per&&/^(sleep|faint)$/.test(A.st0);
 // the close-up: tight on it; only if somebody caught up in it right beside it stands in the way (the man coughing in the
 // smoke, between us and the burner) is he in the close-up with it, framed as one group, never as a stranger in the way
 // (a small thing on a table is looked at from nearer than a car)
 const near0=cl(2.6+Math.max(fp.hx,fp.hz,(fp.y1-fp.y0)/2)*2,3.4,5.2);
 const close=co=>{const P=grpPts(W,f).concat(CX.pts);co.forEach(A=>pts3(W,A).forEach(p=>P.push(p)));const ff=fitD(P,yaw0*.5,14,32),sk=[f].concat(co),pi=LIE(f)?30:14;
  // (headroom: the top of it, sobbing or shaking a little taller than it stands, stays well inside the picture at the closest point too)
  const top=P.reduce((m,p)=>Math.max(m,p[1]),0)+(f.per?.3:.1),room=ly=>(top-ly)/(.72*Math.tan(16*PI/180)),l1=ff.c[1]*(f.per?.95:.85),l2=ff.c[1]*(f.per?.95:.8);
  return[goodShot(W,[ff.c[0],l1,ff.c[2]],yaw0*.5,pi,Math.max(near0,ff.d*1.25,room(l1)*1.1),32,sk),goodShot(W,[ff.c[0],l2,ff.c[2]],yaw0*.5+4,pi-2,Math.max(near0*.88,ff.d*1.08,room(l2)),32,sk)]};
 let fco=[],[cl1,cl2]=close(fco);
 for(let k=0;k<3;k++){const sk=[f].concat(fco),b=blocked(W,cl1,sk)||blocked(W,cl2,sk);if(!b||b===1||!(b.per||b.ani)||b.sup||W.cdist(W.box(b),fp.x,fp.z)>2.2)break;fco.push(b);[cl1,cl2]=close(fco)}
 if(!CX.go)F.shots.push({t0:tl,t1:th,a:cl1,b:cl2,who:[f],co:fco});
 let r0=ppl.find(A=>A.per&&!LIE(A))||ppl[0],fs=null,t=CX.go?hit+CX.late*.92:th;
 // (whose face shows best: seen from where he looks, nobody in the way; the first to react wins when it is close)
 {const rest=A=>W.A.filter(B=>B!==A&&(B.per||B.ani)).map(B=>posAt(F.cueOf(B),t)),up=A=>/^(sit|sitf|stuck)$/.test(A.st0)||A.sup?0:.8;let bk=1e9;
  ppl.filter(A=>A.per&&!LIE(A)).slice(0,5).forEach((A,i)=>{const q=faceShot(F,W,A,t,rest(A),faceY(A),5.6,8,0),k=q.k+(q.w>1?(up(A)?.5:2):0)+i*.25;if(k<bk){bk=k;r0=A;fs=q}});
  if(fs&&fs.w>1&&up(r0))fs=faceShot(F,W,r0,t-.2,rest(r0),faceY(r0),5.6,8,up(r0))}
 // (nobody looks on with a blank face in his own close shot)
 if(r0&&r0.per&&!r0.sup&&(stepAt(F.cueOf(r0).Q,t+.35)||{}).v==="stand"){const c=F.cueOf(r0),nx=c.Q.find(q=>q.t>t+.35);if(!nx||nx.t>t+.8){c.Q=c.Q.filter(q=>!(q.v==="stand"&&q.t>t-.1&&q.t<=t+.35));c.Q.push({t:t-.05,v:"shocked"});c.Q.sort((a,b)=>a.t-b.t)}}
 if(r0){const B=W.box(r0),lo=LIE(r0),hy=lo?.5:r0.per?faceY(r0):B.y1*.7,pi=lo?30:8,s=fs?fs.s:goodShot(W,[B.x,hy,B.z],Math.atan2(B.x-fp.x,8)*30/PI*.4,pi,lo?6.6:5.6,30,[r0]);F.shots.push({t0:t,t1:t+1.5,cu:fs?1:0,a:s,b:fs?fs.e:goodShot(W,s.l,(Math.atan2(s.e[0]-s.l[0],s.e[2]-s.l[2])*180/PI),pi,lo?6:5.1,30,[r0]),who:[r0]});
  // (and he says what everybody is thinking)
  if(r0.per&&!lo&&r0!==f){const md=(stepAt(F.cueOf(r0).Q,t+.6)||{}).v,st=/^(laugh|clap|cheer|dance)$/.test(md)?"lol":f.per?"man":/^burning$/.test(f.st0)&&f.k!=="fireworks"?"fire":/^(flooded|leaking)$/.test(f.st0)?"wet":"",L=SAY["oh"+st]||SAY.oh;F.bub(t+.12,t+1.42,r0,L[(h0>>>4)%L.length])}
  t+=1.5}
 const w0=goodShot(W,[fin.c[0],fin.c[1]*.7,fin.c[2]],yaw0+4,22,fin.d*1.04,34,own);F.shots.push({t0:t,t1:1e9,a:w0,b:w0,drift:{c:[fin.c[0],fin.c[1]*.7,fin.c[2]],yaw:yaw0,p:20,d:fin.d*1.04,f:34}});
 F.dur=1e9;F.meter=[[0,3],[hf,9]];W.FLAT=CW.FLAT;return legalize(F,W)}
/* ============ THE FIX (the mini movie of the plan) ============ */
/* people called by the state they are in: [the word, the poses it fits] */
const HOWIS=[[/^[وف]?(?:ال|لل|بال)?(?:نايم|نايمه|نايمين|راقد|راقدين)$|^(?:sleeping|sleeper)$/,/^(sleep|faint)$/],[/^[وف]?(?:ال|لل|بال)?(?:مغمي|مريض|تعبان|طايح|دايخ)$/,/^(faint|sleep|sitf|sweat)$/],[/^[وف]?(?:ال|لل|بال)?(?:زعلان|زعلانه|معصب|معصبه|غضبان|متنرفز)$|^angry$/,/^(angry|cry|panic)$/],[/^[وف]?(?:ال|لل|بال)?(?:حزين|حزينه|باكي|يبكي|تبكي)$|^(?:sad|crying)$/,/^(cry|angry)$/],[/^[وف]?(?:ال|لل|بال)?(?:بردان|بردانه|بردانين|يرتجف)$/,/^shiver$/],[/^[وف]?(?:ال|لل|بال)?(?:مصدوم|مصدومه|مفجوع|خايف|خايفه)$|^scared$/,/^(shocked|panic|cry)$/],[/^[وف]?(?:ال|لل|بال)?(?:جالس|جالسه|قاعد)$/,/^sit/]];
/* the plan, read into actions: [{k: verb, it: item prop or null, tgt: actor, cap: the player's own words for it}] in the order they were said */
/* ============ WHERE HE SAYS IT GOES ============
   «حط اللوح تحت الكفر», «الكرسي جنب العروس», «الدلو قدام المكيف», «الصندوق بين الطاولة والكنب»: the word of the place, and the thing it is
   measured from. The clear words first (under, beside, behind…); «على», «في» and «عند» only where there is nothing clearer. */
const REL=[["under",/^(?:من)?(?:تحت|اسفل|بتحت)(ه|ها|هم|ي|ك)?$|^(?:under|underneath|beneath|below)$/],["on",/^(?:من)?(?:فوق|اعلي|بفوق)(ه|ها|هم|ي|ك)?$|^(?:atop|above|over)$/],["behind",/^(?:من)?(?:ورا|وراء|وري|خلف)(ه|ها|هم|ي|ك)?$|^behind$/],["front",/^(?:من)?(?:قدام|امام|قبال|مقابل|قدم)(ه|ها|هم|ي|ك)?$|^(?:front|before)$/],
  ["beside",/^(?:ب|من|ل)?(?:جنب|جانب|جمب|يم|حذا|حول|حوالين|قرب|يمين|يسار)(ه|ها|هم|ي|ك)?$|^(?:beside|besides|near|by|next|alongside|around)$/],["between",/^(?:ب)?(?:بين)(هم|هما|هن)?$|^between$/],["in",/^(?:ب)?(?:داخل|جوا|جوه|وسط|بوسط)(ه|ها|هم|ي|ك)?$|^(?:inside|into|within)$/]],
 REL2=[["on",/^علي(ه|ها|هم)?$|^(?:on|onto)$/],["in",/^في(ه|ها|هم)?$|^in$/],["beside",/^عند(ه|ها|هم|ي|ك)?$|^at$/]],
 // (the verbs that put a thing somewhere; anything else said with a place only says where it is that he does it)
 PLK=/^(put|hide|insert|hold|use|hang|bury|push|throw|roll|shoot|connect|move|drop|give|open|cover|lift|repair|fill|remove)$/,
 GROUND=/^(?:ال|لل|عل)?(?:ارض|ارضيه|شارع|طريق|رمل|رمال|تراب|بلاط|اسفلت|رصيف|سيراميك)$|^(?:floor|ground|road|street|sand|pavement)$/,
 PARTS=[["wheel",/^(?:ال|لل)?(?:كفر|كفرات|كفرين|كفراتها|كفرها|عجله|عجلات|عجلاتها|عجلتها|تاير|تايرات|تواير|اطار|اطارات|اطارها)$|^(?:wheels?|tires?|tyres?)$/],["hood",/^(?:ال)?(?:كبوت|كبوتها|بونيه|بونت|مكينه|محرك)$|^(?:hood|bonnet|engine)$/],["roof",/^(?:ال)?(?:سقف|سقفها|سطح|سطحها|تنده)$|^(?:roof|top)$/],
  ["trunk",/^(?:ال)?(?:شنطه|شنطتها|دبه|صندوق|حوض)$|^(?:trunk|boot)$/],["head",/^(?:ال)?(?:راس|راسه|راسها)$|^head$/],["feet",/^(?:ال)?(?:رجل|رجله|رجلها|رجول|رجوله|رجلين|رجلينه|قدم|قدمه|ارجل|قاعده|قاعدته|قاعدتها)$|^(?:foot|feet|legs?|base)$/],["hand",/^(?:ال)?(?:يد|يده|يدها|يدين|ايد|ايده|كفه|جيبه|جيب)$|^(?:hands?|pocket)$/],["side",/^(?:ال)?(?:باب|جهه|ناحيه|طرف|حافه)$|^(?:side|edge|door)$/]];
const RELW=w=>REL.some(q=>q[1].test(w));
/* ws: the words from a to b (the item's own at it0, n of them); obs: the things of the scene he names, {A,w}; brk(i): the sentence ends before i */
function placeOf(ws,a,b,it0,n,obs,brk,cars){const own=i=>it0>=0&&i>=it0&&i<it0+n;let h=null;
 for(const L of[REL,REL2]){for(let i=a+1;i<=b&&!h;i++){if(brk(i))break;if(own(i))continue;const w=ws[i].w.replace(/^و(?=.{4})/,"");for(const [r,re] of L){const m=re.exec(w);if(m&&!(r==="beside"&&w==="by"&&!obs.some(o=>o.w>i&&o.w<=i+3))){h={rel:r,i,suf:m.slice(1).find(Boolean)||null};break}}}if(h)break}
 if(!h)return null;const o={rel:h.rel,w:h.i,self:/^[يك]$/.test(h.suf||"")?1:0,ref:h.suf&&!/^[يك]$/.test(h.suf)?1:0};if(h.suf)return o;
 // the noun: past «the», «side of», «top of»…
 let j=h.i+1;while(j<=b&&!brk(j)&&/^(?:the|a|an|my|his|her|of|to|من|side|جهه|ناحيه|طرف|كل|هذا|هذي|ذا|احد|اي|front|top|middle)$/.test(ws[j].w)&&j<h.i+4){if(/^(?:front)$/.test(ws[j].w))o.rel="front";if(ws[j].w==="top")o.rel="on";if(ws[j].w==="middle")o.rel="in";j++}
 if(j>b||j>h.i+1&&brk(j))return o;if(brk(h.i+1))return o;if(own(j))return o;const w=ws[j].w,at=i=>obs.find(q=>q.w===i),me=/^(?:راسي|نفسي|جسمي|me|myself)$/.test(w);if(me){o.self=1;return o}o.e=j;
 if(GROUND.test(w)&&/^(on|in|beside)$/.test(o.rel)&&!at(j)){o.rel="floor";return o}
 const P=PARTS.find(q=>q[1].test(w)),A=at(j),nx=j+1<=b&&!brk(j+1)?at(j+1)||(/^(?:of|the)$/.test(ws[j+1].w)?at(j+2)||at(j+3):null):null;
 if(P&&nx){o.A=nx.A;o.part=P[0];o.e=nx.w}else if(A){o.A=A.A}else if(P){o.part=P[0];if(/^(wheel|hood|roof|trunk)$/.test(P[0])&&cars.length)o.A=cars[0]}else o.lost=w;
 if(o.rel==="between"){const L=obs.filter(q=>q.w>h.i&&q.w<=b&&q.A);if(L.length){o.A=L[0].A;o.e=L[0].w;const s=L.find(q=>q.A!==L[0].A);if(s){o.B=s.A;o.e=s.w}}}
 return o}
/* two readings of one plan, the server's (L) and the game's own (R): is there anything in the first, a doer, a thing or a deed, that the second
   has not? (The second one knows more of how: the part, the place, the item in his hand. So it stays, as long as nothing is missing.) */
const DEEDS=["hit smash kick crash kickit bite blast","put hang tape insert give stack bury","pull tie connect","wash sweep dry tidy spray pour suck wear","fly rise fly swim","repair swap open plug hammer","burn heat cook","say shout order call scare expel sorry magic","look touch check stand take seek help run move push","eat drink","lift remove take fetch","cover wrap shade hide enter","jump dance climb ride sit sleep","squash squeeze split cut","sink dig bury","switch unplug close stop","cool extinguish freeze blow spray pour"].map(s=>s.split(" "));
function more(L,R,known){const kd=x=>!x||x==="hero"?null:x.k||x.c||null,who=o=>{const b=o.rig==="act"||o.rig==="appear"?o.a:[].concat(o.by||[])[0];return!b?"hero":typeof b==="string"?b:b.c||b.k||"#"+b.i},all=X=>{const S=new Set();X.forEach(o=>{[o.a,o.b,o.tgt,o.tgt2,o.th].forEach(x=>{const k=typeof x==="string"?x==="hero"?null:x:kd(x);if(k)S.add(k)});if(o.it)S.add("i:"+o.it.label);(o.cs||[]).forEach(c=>S.add(c));const w=who(o);if(w!=="hero")S.add(w)});return S},
 SR=all(R),near=(a,b)=>a===b||DEEDS.some(g=>g.includes(a)&&g.includes(b));/* (a tool he never spoke of, a crane nobody called: not his plan) */for(const k of all(L))if(!SR.has(k)&&k.slice(0,2)!=="i:"&&known(k))return true;
 return L.some(o=>o.k!=="come"&&!R.some(r=>(near(r.k,o.k)||r.rig&&r.rig===o.rig&&!/^(act|works|heft)$/.test(r.rig))&&(who(r)==="hero")===(who(o)==="hero")))}
// words that say how, how much or why, and nothing the film would have to show; and what the trouble itself is called
const ISIN=[[/^(?:ال|بال|لل)?(?:نار|حريق|حريقه|لهب|fire|flames?)$/,/^burning$/],[/^(?:ال|لل)?(?:زجاج|قزاز|شظايا|كسر|glass)$/,/^(broken|exploded)$/],[/^(?:ال|لل)?(?:دخان|دخاخين|ريحه|smoke|smell)$/,/^(smoking|burning)$/]];
ISIN.push([/^(?:ال)?(?:قميص|ثوب|ملابس|جاكيت|بشت|وجه)(?:ه|ها|ي|هم)?$/,null]);
const HIMIT=/^(?:علي|ل|في|مع|من|جنب|فوق|تحت|حول|قدام|ورا|عند|بين|داخل|عن)(?:ه|ها|هم|هن|نا|ي)$|^(?:him|her|it|them|me|us)$/,
 FORIT=/^(?:عشان|علشان|عشانها|لان|لانه|لانها|حتي|كي|لكي|بدل ما|because|so that|until|till|before|قبل|بدون|without)$/,
 HOW=/^(?:ب?(?:سرعه|قوه|هدوء|شويش|راحه|عنف|حماس|ذكاء|دقه|حذر|رفق|لطف|كل|ساعه|نفس|ضبط|يد|ايد|يدي|ايدي|نفسي|نفسها|نفسه)|(?:مره|جدا|حيل|واجد|كثير|قليل|اول|اخر|ثاني|ثالث|كويس|تمام|طيب|مثل|زي|كان|كانه|كانها|يكون|تكون|صار|يصير|تصير|راح|ابي|ابغي|نبي|بنفسي|لحالي|وحدي|مرتين|ثلاث|اربع|خمس|عشر|الف|مليون|ايضا|كذلك|لازم|بدايه|نهايه|قوتي|قوتنا|خلف|امام|وانا|خلينا|سوا|سويه|قاعد|جالس|خشبي|خشبيه|كهربايي|كهربايه|حديدي|بلاستيكي|مبلل|مبلله|اترك|تركت|هواء|احد|فقط|جيدا|تماما|بشده|ببطء|بلطف|بعنايه|بحذر|لذلك|لذا|اذن|عندها|حينها|مجددا|دائما|سويا|معا|جميعا|اولا|ثانيا|ثالثا|عندما|بينما|اثناء|خلال|بحيث|بشكل|بطريقه|طريقه|ذلك|تلك|هؤلاء|حتما|بالتالي|البارد|البارده|الحار|القوي|القويه|الكبير|الكبيره|الصغير|الصغيره|محتوياته|محتوياتها|دقيقه|ثانيه|ساعه|يوم|كامل|كامله|كبير|كبيره|صغير|صغيره|طويل|طويله|قوي|قويه|جديد|جديده|قديم|قديمه|ثقيل|ثقيله|حار|حاره|بارد|بارده|فوري|فورا|حالا|الحين|الان|مباشره|اخيرا|برضو|بعد|كمان|هذا|هذي|هذه|ذي|ذا|اللي|الي|وانا|احنا|هم|كلنا|كلهم|سوا|مع|بعض|شويه|شوي)|quickly|slowly|really|very|just|again|away|back|hard|well|fast|gently|carefully|little|bit|all|one|two|three|big|small|huge|tiny|new|old|now|will|would|can|please|let|lets|gonna|going|some|him|her|them|this|that|these|those|which|while|out|off|down|own|both|together|around|make|made|و?خله|و?خلها|و?خلهم|ا?خلي|و?اخلي|نخلي|خليت|خليتها|خليته|الناس|الكل|الارض|المكان|الحساب|الشارع|الرجال|زار|حل|وقف|رحت|طلعت|وصلت|سلم|طرف|طرفه|والطرف|الوقت|مكان|بدال|راسي|كتفي|ظهري|نسخ|نسخه|نسختين)$/,
 ACHE=/^(?:ال)?(?:مشكله|موقف|كارثه|مصيبه|وضع|موضوع|شي|شيء|اشياء|غرض|اغراض|حل|فزعه|سالفه|problem|thing|things|stuff|mess|situation|disaster)$/;
function readPlan(plan,W,props){const text0=String(plan&&plan.text||"").slice(0,240),/* («العربية» is a car in half of the Arab world, a trolley in ours) */text=/عربي[ةه]|عربيت/.test(text0)&&!/تسو[قّ]/.test(text0)&&!W.A.some(A=>A.k==="cart")&&W.A.some(A=>A.fam==="vehicle")?text0.replace(/عربي(?=[ةه]|ت(?:ي|ه|ها|نا)(?:$|[^ء-ي]))/g,"سيار"):/(?:^|\s)[وي]?[يت]وصل(?:ني|نا)(?=\s|$)/.test(text0)&&!/ركب/.test(text0)?/* («يوصلني»: he comes with a car, and he gets in) */text0.replace(/(?:^|\s)(?:عشان\s|علشان\s)?[وي]?[يت]وصل(?:ني|نا)(?=\s|$)/,"، وجت سيارة وركبت السيارة"):text0,low=LEX.norm(text),ws=LEX.words(low),ow=text.match(/[a-zA-Z0-9\u0621-\u0652\u0640\u0670\u0671\u0660-\u0669]+/g)||[];
 const wi=at=>{let k=-1;for(let i=0;i<ws.length;i++)if(ws[i].at<=at)k=i;return k};
 // who does what (js/02b-who.js): what somebody else does, and whoever he sends for, is theirs; the rest is his
 let who=null;try{if(text.trim()&&typeof WHO!=="undefined")who=WHO.read(text,{cast:W.A.map(A=>({k:A.k,fam:A.fam})),items:props.map(p=>p.label),rain:!!(W.spec&&W.spec.weather==="rain")})}catch(e){console.warn("who: "+e.message)}
 const EV=who?who.ev.slice():[],mine=EV.filter(v=>v.by==="hero");
 const acts=text.trim()?LEX.acts(text,low).map(a=>({k:a.k,w:wi(a.at)})).filter(a=>!who||!who.take.has(a.w)).concat(mine.map(v=>({k:v.k,w:v.w}))).filter((a,i,L)=>!L.some((b,j)=>j<i&&b!==a&&b.k===a.k&&/^[a-z]/.test(ws[a.w].w)&&a.w>=b.w&&a.w-b.w<5&&/^(make|made)$/.test(ws[b.w].w))).sort((a,b)=>a.w-b.w):[];
 // (a picked item that is somebody, «زميل», comes himself)
 const came=new Set(EV.filter(v=>v.it).map(v=>v.it));props=props.filter(p=>!came.has(p.label));
 // (how many of its words he said: «اللوح» is one word, «لوح الخشب» two)
 const span=(i,label)=>{const m=LEX.words(LEX.norm(label||"")).map(q=>q.w),has=w=>m.some(q=>q.length>2&&(w===q||[...LEX.peel(w)].includes(q)));let n=1;while(n<m.length&&ws[i+n]&&(has(ws[i+n].w)||ws[i+n+1]&&n+1<m.length&&!RELW(ws[i+n].w)&&has(ws[i+n+1].w)))n++;return n};
 const its=props.map(p=>{const at=text.trim()?LEX.item(text,{n:p.label},low):-1,w=at>=0?wi(at):-1;return{p,w,n:w>=0?span(w,p.label):1}});
 for(let i=acts.length;i--;)if(its.some(x=>x.w>=0&&acts[i].w>=x.w&&acts[i].w<x.w+x.n))acts.splice(i,1);
 for(let i=acts.length;i--;)if(/^(trip|remove|fetch)$/.test(acts[i].k)&&acts[i].w>0&&/^(لين|الين|لما|حتي|الي|until|till)$/.test(ws[acts[i].w-1].w))acts.splice(i,1);
 for(let i=acts.length-1;i>0;i--)if(acts[i].k===acts[i-1].k&&acts[i].w===acts[i-1].w+1&&/^(?!و).+ه$/.test(ws[acts[i].w].w))acts.splice(i,1);
 for(let i=acts.length-2;i>=0;i--)if(acts[i].k==="trip"&&acts[i+1].w===acts[i].w+1&&/^[ان]/.test(ws[acts[i+1].w].w)){acts[i+1].w0=acts[i].w;acts.splice(i,1)}
 const nA=W.A.length,obs=[],OBJC=[];ws.forEach((q,i)=>{if(q.w.length<3||typeof ODD!=="undefined"&&ODD.item&&ODD.item(q.w,(ws[i+1]||{}).w)&&!ODD.GIANT.test((ws[i-1]||{}).w||"")&&!acts.some(a=>a.w===i)||/^[a-z]/.test(q.w)&&acts.some(a=>a.w===i)&&typeof CRG!=="undefined"||who&&who.own.has(i)&&typeof CRG==="undefined"||its.some(x=>x.w>=0&&i>=x.w&&i<x.w+x.n))return;let k=null;try{k=SSPEC.kindOf(q.w)}catch(e){}if(typeof ODD!=="undefined"&&!acts.some(a=>a.w===i)){const o=ODD.find(q.w,W.spec&&W.spec.place,W.env&&W.env.indoor,(ws[i+1]||{}).w);if(o&&(!k||o.own))k=o.k}if(typeof CRG!=="undefined"){if(CRG.colOf(q.w)!=null&&/^(paint|become|put|build)$/.test(((acts.filter(a=>a.w<i).pop())||{}).k||""))return;const g=CRG.guest(i,ws,acts);if(g){let j=W.A.findIndex(A=>A!==W.hero&&A.k===g.k);if(j<0&&SSPEC.FAMOF[g.k]&&g.m!=="beast")j=SSPEC.pick(g.k,W.A.map(A=>A===W.hero?{}:A));if(j>=0){obs.push({A:W.A[j],w:i});return}const A={i:W.A.length,k:g.k,n:ow.length===ws.length?ow[i]:q.w,ext:1,cast:1,live:g.m!=="car",fam:"thing",per:false,ani:false,riders:[],st0:"idle"};W.A.push(A);obs.push({A,w:i});return}}if(!k||who&&who.own.has(i)&&!(typeof CRG!=="undefined"&&CRG.oddC(k)))return;
  if(k==="door"&&!W.A.some(A=>A.k==="door")&&typeof CRG!=="undefined"){const D=(obs.filter(o=>CRG.DOORS.test(o.A.k)).pop()||{}).A||(CRG.DOORS.test(W.focus.k)?W.focus:null);if(D){obs.push({A:D,w:i});return}}
  const j=SSPEC.pick(k,W.A.map(A=>A===W.hero?{}:A));if(j>=0&&!(/^(?:tree|palm)$/.test(k)&&W.A[j].k!==k&&typeof CRG!=="undefined"))obs.push({A:W.A[j],w:i});else if(typeof CRG!=="undefined"&&CRG.sets(k,i,ws,acts)){const A={i:W.A.length,k,n:ow.length===ws.length?ow[i]:q.w,ext:1,fam:SSPEC.FAMOF[k]||"thing",per:false,ani:false,riders:[],st0:"idle"};W.A.push(A);obs.push({A,w:i})}});
 // somebody called by the state he is in: «النايم», «الزعلان», «البردان»
 // («النار» is what burns here, «الزجاج» what lies in pieces, «الدخان» what smokes)
 ws.forEach((q,i)=>{if(acts.some(a=>a.w===i)||who&&who.own.has(i)||its.some(x=>x.w>=0&&i>=x.w&&i<x.w+x.n))return;const h=ISIN.find(h=>h[0].test(q.w));if(!h)return;if(!h[1]){if(obs.some(o=>o.w===i))return;const A=W.A.find(A=>A.per&&A!==(W.hero&&W.hero.A)&&/^(shocked|cry|panic|sit|angry|shiver|stuck|sweat|run)$/.test(A.st0));if(A)obs.push({A,w:i});return}const o=obs.find(o=>o.w===i);if(o&&(h[1].test(o.A.st0)||o.A.ext===1&&!/^(fire_pit|window|puddle)$/.test(o.A.k)))return;const A=[W.focus].concat(W.A).find(A=>A&&!A.per&&!A.ani&&!A.ext&&h[1].test(A.st0));if(!A)return;if(o)o.A=A;else obs.push({A,w:i})});
 ws.forEach((q,i)=>{if(obs.some(o=>o.w===i)||acts.some(a=>a.w===i)||who&&who.own.has(i))return;const h=HOWIS.find(h=>h[0].test(q.w));if(!h)return;const A=W.A.find(A=>A.per&&!(W.hero&&A===W.hero.A)&&h[1].test(A.st0));if(A)obs.push({A,w:i})});obs.sort((a,b)=>a.w-b.w);
 // what he names and did not pick turns up all the same («ربطته بالحبل», «رميت الكرة»): what he does something WITH, three things at most
 const OBJ=/^(throw|shoot|roll|put|hang|give|use|pour|fill|spray|cover|wear|eat|drink|play|read|fetch|take|swap|connect|plug|insert|hold|bury|pay|sell|switch|blow|tape|tie|wrap|mix|shake|squeeze|open|lift|shade|sing|spin|extinguish|cool)$/,PRE=/^(من|علي|في|فوق|تحت|جنب|عند|عن|الي|قدام|ورا|حول|مع|بدون|غير|زي|مثل|on|in|into|from|under|near|with|of|at|to)$/;
 // («حط الدلو تحت المكيف», and a bucket stands in the scene: that is the one he picks up and puts there)
 const own1=i=>{const j=obs.findIndex(o=>o.w===i);if(j<0)return null;const A=obs[j].A,a=acts.filter(a=>a.w<i).pop(),q=ws[i+1];return A!==W.focus&&!A.per&&!A.ani&&A!==(W.hero&&W.hero.A)&&!(A.riders||[]).length&&!A.sup&&A.fam!=="vehicle"&&a&&PLK.test(a.k)&&i-a.w<3&&q&&RELW(q.w)&&obs.some(o=>o.w>i&&o.A!==A)?A:null};
 if(text.trim()&&typeof IC!=="undefined"&&IC.cat){const busy=i=>!own1(i)&&(who&&(who.own.has(i)||who.take.has(i))||its.some(x=>x.w>=0&&i>=x.w&&i<x.w+x.n)||acts.some(a=>a.w===i)||obs.some(o=>o.w===i)),L=[];
  Object.keys(IC.cat).forEach(k=>{const n=IC.cat[k][0];if(props.some(p=>p.label===n))return;const at=LEX.item(text,{n},low);if(at<0)return;const i=wi(at);if(i<0||busy(i)||typeof CRG!=="undefined"&&CRG.WHEELW.test(ws[i].w))return;const m=LEX.words(LEX.norm(n)).map(q=>q.w),w=ws[i].w,hit=m.filter((q,j)=>ws[i+j]&&(ws[i+j].w===q||[...LEX.peel(ws[i+j].w)].includes(q))).length;if(!hit&&!LEX.alias(n,w)&&!(m.length===1&&w.length>=6&&w.replace(/^[وف]?(?:ب?ال|لل|ب|ل)?/,"")[0]===m[0][0]))return;L.push({k,n,i,m:m.length,s:hit*3-m.length,w})});
  // (a hat, a crown, a sword, a bomb: in nobody's bag, and carried all the same)
  if(typeof ODD!=="undefined"&&ODD.item)ws.forEach((q,i)=>{if(busy(i))return;const h=!ODD.GIANT.test((ws[i-1]||{}).w||"")&&ODD.item(q.w,(ws[i+1]||{}).w);if(h)L.push({k:h.icon.slice(2),n:h.label,i,m:1,s:9,w:q.w})});
  L.sort((a,b)=>a.i-b.i||b.s-a.s);let last=-9;const got=[];
  // «فكيت الشماغ بالمسطرة»: one deed, with the ruler. The shmagh is what it is done to, not a second thing in his hands
  const TOOLED=/^(tape|tie|wrap|dry|wash|open|remove|pull|lift|cut|repair|hammer|sweep|cover|plug|hit|smash|seek|check|spin|heat|blow|swap|sew|cool|shake|squeeze|take|dig|close)$/,withT=i=>{for(let j=i+1;j<Math.min(ws.length,i+4);j++){if(acts.some(a=>a.w===j)||/[،,.;!؟?\n]/.test(low.slice(ws[j-1].at,ws[j].at)))return false;if(/^ب..+/.test(ws[j].w)&&(its.some(x=>x.w===j)||L.some(c=>c.i===j))||/^with$/.test(ws[j].w))return true}return false};
  for(let j=L.length;j--;){const c=L[j],a=acts.filter(a=>a.w<c.i).pop();if(a&&a.w===c.i-1&&TOOLED.test(a.k)&&!/^ب/.test(ws[c.i].w)&&withT(c.i)){OBJC.push({i:c.i,p:{id:"x:"+c.k,label:c.n,icon:"c_"+c.k,ext:1}});L.splice(j,1);if(c.k==="shmagh"){const A=W.A.find(A=>A.per&&/^(panic|stuck|shocked|cry)$/.test(A.st0)&&A!==(W.hero&&W.hero.A));if(A)obs.push({A,w:c.i})}}}obs.sort((a,b)=>a.w-b.w);
  for(const c of L){if(c.i<=last||got.length>2)continue;const w=c.w,by=/^[وف]?ب(?:ال)?..+/.test(w)&&(!/^ب/.test(LEX.norm(c.n))||/^[وف]?بال/.test(w)),a=acts.filter(a=>a.w<c.i).pop(),mid=a?ws.slice(a.w+1,c.i).map(q=>q.w):[],and=/^و/.test(w)&&got.some(q=>q.i+q.m===c.i),wit=/^with$/.test((ws[c.i-1]||{}).w||"")||/^(the|a|my)$/.test((ws[c.i-1]||{}).w||"")&&/^with$/.test((ws[c.i-2]||{}).w||"");
   const gap=a&&low.slice(ws[a.w].at,ws[c.i].at),far=a&&(/[،,.;!؟?\n]/.test(gap)||mid.length>3||mid.some(q=>PRE.test(q)&&!(/^(sing|play)$/.test(a.k)&&/^(علي|on|with)$/.test(q)))||EV.some(v=>v.w>a.w&&v.w<c.i&&v.by!=="hero"));
   // («خليت اللوح تحت الكفر», «حط تحت الكفر لوح»: whatever the verb, he says where it goes)
   const sp=span(c.i,c.n),rel=ws[c.i+sp]&&RELW(ws[c.i+sp].w)||a&&PLK.test(a.k)&&!/[،,.;!؟?\n]/.test(gap)&&mid.length<5&&mid.some(q=>RELW(q))&&!RELW(mid[mid.length-1])&&!/^(?:ال|و|ب|لل)/.test(w);
   if(!(by||wit||and||rel||a&&!far&&OBJ.test(a.k)))continue;c.m=c.s===9?1:sp;got.push(c);last=c.i+c.m-1;const mv=own1(c.i);its.push({p:{id:"x:"+c.k,label:c.n,icon:"c_"+c.k,ext:1,mv},w:c.i,n:c.m});if(mv)obs.splice(obs.findIndex(o=>o.w===c.i),1)}}
 // clauses: punctuation, «ثم/بعدين/وبعدها», and every new verb once the clause already has one
 const SEPW=/^(ثم|وثم|بعدين|وبعدين|بعدها|وبعدها|then|after|afterwards|next)$/;const cw=new Array(ws.length).fill(0);let c=0,hasV=false;
 // (and wherever somebody else's doing begins; a name he only calls out stays in his own sentence)
 const br=new Map(),CE=[];EV.forEach(v=>{if(!(v.a>=0)||v.by==="hero"||(v.k==="come"&&!v.said||v.called)&&!who.take.has(v.a))return;const o=br.get(v.a);if(!o||/^(come|go)$/.test(o.k))br.set(v.a,v)});
 for(let i=0;i<ws.length;i++){const gap=i?low.slice(ws[i-1].at+ws[i-1].w.length,ws[i].at):"";if(/[،,.;!؟?\n]/.test(gap)||SEPW.test(ws[i].w)&&!(ws[i].w==="next"&&ws[i+1]&&ws[i+1].w==="to")){c++;hasV=false}
  if(br.has(i)){if(i&&cw[i-1]===c)c++;hasV=true;CE[c]=br.get(i)}else if(acts.some(a=>a.w===i)){if(hasV)c++;hasV=true}cw[i]=c}
 const C=[];for(let k=0;k<=c;k++)C.push({e:cw.lastIndexOf(k),a:acts.filter(a=>a.w>=0&&cw[a.w]===k),i:its.filter(x=>x.w>=0&&cw[x.w]===k).sort((p,q)=>p.w-q.w),o:obs.filter(x=>cw[x.w]===k)});
 // the caption of a step: his own words, from the verb (or the item) to the end of what he said about it, seven words at most, never
 // ending on a loose «على» or "the"; a step that begins with the item itself loses the «و» stuck to it
 const LOOSE=/^(و|ثم|بعدين|وبعدين|بعدها|وبعدها|على|علي|في|من|الى|إلى|عن|مع|ب|لين|حتى|بس|لكن|أو|او|كل|اللي|الي|عشان|علشان|لان|لأن|ما|لا|هو|هي|قبل|بعد|تحت|فوق|عند|بين|عليه|the|a|an|on|in|into|onto|of|with|to|and|my|his|her|their|at|for|from|then|so|by|over|under)$/i,
  words=(a,b,it)=>{const W0=ow.length===ws.length?ow:ws.map(q=>q.w);a=Math.max(0,a);b=Math.min(W0.length-1,b,a+6);while(b>a&&LOOSE.test(W0[b]))b--;const o=W0.slice(a,b+1);if(it&&o.length&&/^و/.test(o[0])&&o[0].length>3&&!/^و/.test(String(it.label||"")))o[0]=o[0].slice(1);return o.join(" ")};
 const W0=ow.length===ws.length?ow:ws.map(q=>q.w),brk=i=>i<=0||/[،,.;!؟?\n]/.test(low.slice(ws[i-1].at+ws[i-1].w.length,ws[i].at)),LIVE=A=>A&&(A.per||A.ani),
  kindAt=i=>{let k=null;try{k=ws[i]&&ws[i].w.length>2?SSPEC.kindOf(ws[i].w):null}catch(e){}return k},
  makeAt=i=>{if(!ws[i])return null;if(typeof CRG==="undefined")return kindAt(i);const q=CRG.kindFor(ws[i].w,(ws[i+1]||{}).w,W);return q&&!q.live?q.k:null},
  whoAt=i=>{const k=kindAt(i);if(!k)return null;const j=SSPEC.pick(k,W.A);return j>=0&&LIVE(W.A[j])?W.A[j]:null};
 const SAYTO=/^(له|لها|لهم|لك|لكم|لنا|عليه|عليها|عليهم|ان|انه|انها|انهم|بصوت|عالي|بهدوء|him|her|them|to|that)$/,ALLOF=/^(?:لل|ل|علي)(?:كل|جميع|ناس|شباب|ربع|عيال|حضور|موجودين|ضيوف|حاضرين)$/;
 // (from: the word of the verb. What stands between him and it: whoever he says it to)
 const quote=from=>{let i=from+1,A=null;while(i<ws.length&&!brk(i)){const w=ws[i].w,a=/^(?:لل|ل|علي|ال)/.test(w)?whoAt(i):null;if(a&&!A){A=a;i++;continue}if(w==="علي"&&!A&&whoAt(i+1)){i++;continue}if(SAYTO.test(w)||ALLOF.test(w)){i++;continue}break}
  const s=i;let n=0;while(i<ws.length&&n<7&&(i===s||!brk(i))&&!SEPW.test(ws[i].w)&&!acts.some(a=>a.w===i&&a.w!==from)){const v=EV.find(v=>v.by!=="hero"&&(v.w===i||v.a===i));if(v&&!v.told&&!(i===s&&A))break;i++;n++}
  let e=i-1;while(e>=s&&LOOSE.test(W0[e]))e--;if(e<s)return{A,s:""};let t=W0.slice(s,e+1).join(" ").replace(/^[:\-–—"«»'“”\s]+|["«»'“”\s]+$/g,"");if(t&&!/[!؟?.…]$/.test(t))t+="!";return{A,s:t}};
 // (the noun a verb goes with, in his own words: «رحت للبقالة», «جبت كفر جديد», «كتبت لوحة ممنوع الجلوس»)
 const noun=(from,skip,max,all)=>{const L=[];for(let i=from+1;i<ws.length&&L.length<max;i++){if(brk(i)&&i>from+1||SEPW.test(ws[i].w)||acts.some(a=>a.w===i)&&!(all&&!/^(و|and$)/.test(ws[i].w))||br.has(i)&&CE[cw[i]]!==CE[cw[from]])break;if(!L.length&&(skip.test(ws[i].w)||all&&/^(?:لل|ل)/.test(ws[i].w)&&(whoAt(i)||ws[i+1]&&/^(رساله|لوحه|ورقه|كرت|خطاب)$/.test(ws[i+1].w))))continue;if(L.length&&!all&&(/^(من|علي|في|فوق|تحت|عشان|علشان|لين|مع|حق|اللي|الي|عند|حول|حوالين|حواليه|حولها|قدام|جنب|ورا|بين|داخل|و|ب|وانا|وهو|و(?=ال).*|for|from|to|and|so|with)$/.test(ws[i].w)))break;L.push(i)}return L};
 const bareW=w=>String(w||"").replace(/^و(?=ال)|^ف(?=ال)/,"").replace(/^لل(?=..)/,"ال").replace(/[^\p{L}\p{N}\p{M}\- ]/gu,"");
 const TOSK=/^(الي|الى|علي|ل|لين|حتي|عند|من|في|عن|بسرعه|ركض|طيران|لي|لنا|له|لهم|معي|بنفسي|انا|to|the|a|an|my|some|for|back|quickly|me|us|new|spare|big|small|old|fresh)$/,NOWH=/^(برا|بره|خارج|هناك|فوق|تحت|قدام|ورا|بعيد|معه|معهم|اليه|عليه|شوي|out|outside|away|there)$/,
  SIGNW=/^(?:و?ال)?(?:رايه|رايات|بنر|سبوره|زجاج|قماش|لوحه|ورقه|رساله|يافطه|يافطات|اعلان|منشور|ملصق|كرتون|كرتونه|جدار|بوست|تغريده|كلام|شي|اسم|علي|في|له|لهم|لها|فيها|عليها|عليه|بالقلم|بخط|كبير|كبيره|عريض|مكتوب|a|an|the|sign|note|on|it|saying|that|says|big)$/,
  BRIDGE=/^(?:ال)?(?:جسر|كوبري|كبري|قنطره)$|^bridges?$/,BRICK=/جدار|سور|حيط|حاجز|سد|طوب|بلوك|برج|قلعه|كوخ|غرفه|قصر|wall|fence|tower|castle|hut|house|بيت/;
 let la=null;const CARS=/^(sedan|suv|pickup|police_car|taxi)$/,LIKER={sedan:CARS,truck:/^(pickup|tanker)$/,bike:/^motorbike$/,motorbike:/^bike$/,suv:CARS,pickup:/^suv$/},QUIET=(k,l)=>({id:"x:"+k,label:l,icon:"c_"+k,ext:1,quiet:1}),
  ONE=/^(?:وحده|واحد|واحده|غيره|غيرها|بداله|بدالها|بدله|بدلها|جديد|جديده|ثاني|ثانيه|another|new|one|replacement)$/;
 const enrich=o=>{if(o.by||!(o.w>=0)||o.un)return o;const at=Math.floor(o.w+.001),vb=acts.some(a=>a.w===at);
  if(vb&&/^(say|sorry|shout|order|whistle|call|expel|tickle|hug|calm)$/.test(o.k)){const q=quote(at);if(!LIVE(o.tgt)&&q.A)o.tgt=q.A;if(!LIVE(o.tgt)&&la&&(/..(ه|ها|هم)$/.test(ws[at].w)||ws[at+1]&&!brk(at+1)&&(REF.test(ws[at+1].w)||/^(?!ال|لل)...*(ه|ها|هم)$/.test(ws[at+1].w))))o.tgt=la;if(LIVE(o.tgt))la=o.tgt;if(q.s&&(o.k==="say"&&(!/شكر|ودع|سلم|بارك|هن[اي]|رحب|عزم/.test(ws[at].w)||/[:«"“]/.test(text))||/^(shout|call|order)$/.test(o.k)&&/[:«"“]/.test(text)))o.say=q.s;
   if(o.k==="say"&&!o.say){const x=ws[at].w;o.say=/شكر/.test(x)?"مشكور يا الغالي!":/ودع/.test(x)?"مع السلامة!":/سلم/.test(x)?"السلام عليكم!":/بارك|هن[اي]/.test(x)?"مبروك!":/نصح/.test(x)?"اسمع نصيحتي!":/سال/.test(x)?"وش صار هنا؟":/حلف/.test(x)?"والله العظيم!":/عزم/.test(x)?"تفضّلوا، حيّاكم الله!":/رحب/.test(x)?"يا هلا ومرحبا!":/وعد/.test(x)?"أوعدك تنحل!":/اقنع/.test(x)?"صدقني، ما راح تندم!":""}}
  if(vb&&o.k==="expel"&&!LIVE(o.tgt)&&ws[at+1]&&!brk(at+1)&&/^(?:ال)?(?:كل|جميع|ناس|شباب|ربع|عيال|حضور|موجودين|ضيوف|حاضرين|معازيم|موظفين|زباين|زبائن|كلهم|كلكم)$|^(?:every(?:one|body)|all|people|them)$/.test(ws[at+1].w)){o.all=1;o.tgt=null}
  if(vb&&o.k==="trip"){const L=noun(at,TOSK,2);if(L.length&&!NOWH.test(ws[L[0]].w)&&!L.some(i=>i===L[0]&&obs.some(q=>q.w===i))){const a=bareW(W0[L[0]]),w1=L.length>1&&!/^ال/.test(a)&&!/^[a-z]/i.test(a)?" "+W0[L[1]]:"";o.dest=(/^ل(?!ل)..+/.test(a)&&!/^لوحه?/.test(a)?a.slice(1):a)+w1}}
  if(vb&&o.k==="write"){const L=noun(at,SIGNW,7,1),t=(L.length===1&&ws.slice(at+1,L[0]).some(q=>/^رساله$/.test(q.w))?"رسالة ":"")+L.map(i=>W0[i]).join(" ").replace(/^[:\-–—"«»'“”\s]+|["«»'“”\s]+$/g,"");const cq=/[:：«"“]\s*([^»"”\n،.]+)/.exec(text);if(cq&&(text.slice(0,cq.index).match(/[a-zA-Z0-9\u0621-\u0652\u0640\u0670\u0671\u0660-\u0669]+/g)||[]).length>at)o.txt=cq[1].trim().split(/\s+/).slice(0,9).join(" ");o.txt=o.txt||t||"تنبيه: فزعة شغّالة!";o.upto=L.length?L[L.length-1]:at;if(o.upto>at)o.cap=words(at,o.upto);if(!o.it)o.it=QUIET("brush","فرشاة")}
  if(vb&&o.k==="build"){const L=noun(at,TOSK,3);let k=null;for(const i of L){if(BRIDGE.test(ws[i].w)){k="bridge";break}if(BRICK.test(ws[i].w)&&!/بيت|قصر|house|برج|tower/.test(ws[i].w)){k="bricks";break}k=makeAt(i);if(k)break}o.th=k&&!/^(person|animal)$/.test(SSPEC.FAMOF[k]||"")?k:"bricks";o.what=bareW(L.slice(0,2).filter((i,n)=>!n||!/^و/.test(ws[i].w)).map(i=>W0[i]).join(" "));o.dest=L.length?bareW(W0[L[0]]):"";if(!o.it)o.it=QUIET("hammer","مطرقة")}
  if(vb&&o.k==="ride"&&!o.it)rideWhat(o,at);
  if(vb&&o.k==="fetch"&&!o.it){let L=noun(at,TOSK,2),k=L.length?kindAt(L[0]):null;if(!k&&L.length&&typeof ODD!=="undefined"){const q=ODD.find(ws[L[0]].w);if(q&&ODD.has(q.k))k=q.k}const lq=/^[وف]?لقي/.test(ws[at].w);
   if(lq&&(!L.length||/^(?:ال)?(?:حل|سبب|طريقه|فكره|مشكله|خلل|عطل|عله)/.test(ws[L[0]].w))){o.k="seek";o.found=1;return o}
   // «واشتريت وحدة جديدة»: one like the thing he named last
   if(L.length&&ONE.test(ws[L[0]].w)){const p=obs.filter(q=>q.w<at&&!LIVE(q.A)).pop();if(p){const n=bareW(W0[p.w]).replace(/^(?:ال|لل|بال)/,""),fem=/[ةه]$/.test(n);if(!/^(vehicle)$/.test(p.A.fam)&&typeof SSPEC!=="undefined"&&SSPEC.FAMOF[p.A.k]){o.th=p.A.k;o.what=n+(fem?" جديدة":" جديد");return o}o.it={id:"x:box"+at,label:n+(fem?" جديدة":" جديد"),icon:"c_box",ext:1};return o}}
   if(k&&!/^(person|animal|vehicle)$/.test(SSPEC.FAMOF[k]||"")&&!/^(tree|palm|dune|puddle|cloud|elevator|escalator|wall)$/.test(k)){o.th=k;o.what=bareW(L.map(i=>W0[i]).join(" "))}
   else if(L.length)o.it={id:"x:box"+at,label:bareW(L.map(i=>W0[i]).join(" "))||"المطلوب",icon:"c_box",ext:1};else o.it={id:"x:box"+at,label:"المطلوب",icon:"c_box",ext:1}}
  return o};
 // «والعامل ركّب الكفر الاحتياطي»: an item named in somebody else's sentence is handed to him (or used on the problem for him, if it is a
 // machine or an animal); in «ربطناها بالحبل» he is the one who holds it, the others lend a hand
 const lent=[],join=new Map(),bys=v=>[].concat(v.by||[]);
 C.forEach((q,k)=>{const v=CE[k];if(!v)return;if(v.by==="we"||v.by==="all"){if((q.i.length||/^(trip|fetch|build|write|ride|swim|crawl|move)$/.test(v.k))&&v.by==="we"){acts.push({k:v.k,w:v.w});q.a.push(acts[acts.length-1]);join.set(v.w,1);EV.splice(EV.indexOf(v),1)}return}
  if(q.i.length){q.i.forEach((x,j)=>lent.push({x,v,j}));q.i=[]}});
 for(let k=1;k<C.length;k++){const q=C[k],p=C[k-1];if(CE[k]||CE[k-1])continue;if(q.i.length&&(!q.a.length||q.a.length===1&&q.a[0].k==="use")&&p.a.length&&!p.i.length&&!/^(use|give|throw|eat|drink)$/.test(p.a[p.a.length-1].k)){p.i=q.i;p.inst=1;p.span=[p.a[0].w,q.i.length>1?q.i[1].w-1:q.e];p.e=q.e;q.i=[];q.a=[]}}
 const nat=p=>{let k="use";try{k=LEX.afford(getItem(p.id)||{n:p.label})||"use"}catch(e){}return k};
 /* one deed is one deed, and every word of it means what a person would mean by it */
 const shape=R=>{const g=i=>(ws[i]||{}).w||"",mine=o=>o&&!o.by&&!o.rig&&o.k!=="come"&&o.w>=0&&o.w<1e4;
  for(let i=0;i<R.length;i++){const o=R[i],n=R[i+1];
   // «نزلتهم بالحبل», «أنزل الناس من السلم», «نزلت المصعد»: it is them (or it) that he brings down, not himself
   if(!o.by&&o.w>=0&&o.w<1e4&&/^(enter|trip|go|climb)$/.test(o.k)){const at=Math.floor(o.w+.001),m=/^[وف]?(?:ا?نزل(?:ت|نا)?|ننزل)(هم|هن|ه|ها)?$/.exec(g(at)),n1=g(at+1);if(m&&(m[1]||/^(?:ال)?(?:رجال|رجل|رجاجيل|ناس|شباب|شخص|ضيف|ضيوف|عيال|اطفال|طفل|ولد|بنت|حرمه|عايله|عم|شايب|مدير|موظفين|زباين|ركاب|عالقين|مصعد|اصنصير|لفت|ثريا|مكيف)$/.test(n1))){o.k="pull";o.rig=null;o.rel=null;o.tgt=W.A.find(A=>(A.riders||[]).some(r=>r.per))||f}}
   if(!mine(o))continue;const at=Math.floor(o.w+.001);
   // «سويت نفسي اقرا»: he reads
   if(o.k==="distract"&&/^[وف]?(?:سوي|عمل)ت$/.test(g(at))&&g(at+1)==="نفسي"&&mine(n)){n.cap=[o.cap,n.cap].filter(Boolean).join(" ");R.splice(i--,1);continue}
   // «طلعت الخبز بالملعقة»: the bread comes out in his other hand
   const ob=OBJC.find(c=>c.i===at+1);if(ob&&/^(remove|pull|take|open)$/.test(o.k)&&!(o.tgt&&o.tgt.per))o.obj=ob.p;
   // «طلعت السلم»: a real ladder (what he picked is for what he does up there), and what he does up there he does up there
   if(o.k==="climb"&&/^(?:ال|بال|علي)?سلم$/.test(g(at+1)==="علي"?g(at+2):g(at+1))){const A=W.A.find(A=>/^(ladder|escalator)$/.test(A.k)),x=o.it;if(A){o.aim=o.tgt!==A?o.tgt:null;o.tgt=A;o.it=null}else o.it={id:"x:ladder",label:"سلّم",icon:"c_ladder",ext:1};if(x&&x!==o.it&&mine(n)&&!n.it)n.it=x}
   if(o.k==="climb"&&mine(n)&&/^(hold|take|remove|pull|switch|repair|open|hang|cut|unplug|lift)$/.test(n.k)&&!(n.it&&its.some(q=>q.p===n.it&&q.w>=0))){o.then=n.k;o.aim=n.tgt||o.aim||(o.it?o.tgt:null);if(o.it)o.tgt=o.aim||o.tgt;o.cap=[o.cap,n.cap].filter(Boolean).join(" ");R.splice(i+1,1)}
   // «لزقت اصبعي», «سديت اذني»: on somebody's body (whoever is hurt here; else his own)
   if(o.it&&/^(tape|wrap|tie|cover|plug|put|insert|dry|wash|cool|heal|use)$/.test(o.k))for(let j=at+1;j<at+5&&ws[j];j++){const m=/^(?:ب|ل|علي)?(?:(اصبع|اصابع|يد|ايد|ايدي|كف|رجل|قدم|ركبه?|ظهر)|(عين|عيون|عينين|راس|وجه)|(اذن|اذان|اذون))ي?$/.exec(g(j));if(!m||!/ي$/.test(g(j)))continue;if(m[1]){const A=W.A.find(A=>A.per&&A!==(W.hero&&W.hero.A)&&/^(cry|shocked|panic|stuck|sweat|shiver)$/.test(A.st0));if(A){o.tgt=A;o.k="heal";o.rel=null}else o.rel="self"}else if(m[2])o.rel="self";else{o.k="earplug";o.rel=null;o.tgt=null}break}
   // «وديته لأمه»: he walks him over to her
   if(o.k==="move"&&!o.b){const m=/^(?:الي|ل|عند)?(ام|ابو|اب|اهل|والد|والدت|ماما|بابا)(?:ه|ها|هم|ي)?$/.exec(g(at+1))||/^(?:الي|عند)$/.test(g(at+1))&&/^(ام|ابو|اهل|والد|والدت)(?:ه|ها|هم)$/.exec(g(at+2)),kid=W.A.find(A=>/^(boy|girl|child|kid|baby)$/.test(A.k)),mum=m&&(W.A.find(A=>A.per&&A!==(W.hero&&W.hero.A)&&(/^(ابو|اب|والد|بابا)$/.test(m[1])?/^(man|guest|elder)$/:/^(woman|mother|bride)$/).test(A.k))||W.A.find(A=>A.per&&A!==kid&&A!==(W.hero&&W.hero.A)&&A.k!=="guard"));if(kid&&mum){o.tgt=o.a=kid;o.b=mum;o.rig="bring";o.rel="beside";o.k="move";o.it=null}}
   // «نزلت المغناطيس وطلعت الجوال»: the thing he let down is what pulls it out
   if(n&&mine(n)&&o.it&&!n.it&&/^(remove|pull|take)$/.test(n.k)&&(o.k==="put"||o.k==="insert"||o.k==="throw")&&(o.rel==="in"||!o.rel)&&/مغناطيس|حبل|خطاف|صنار|سنار|عصا|سلك|ملقط|شبك|شفاط|magnet|rope|hook|stick/i.test(o.it.label||"")){n.it=o.it;n.cap=[o.cap,n.cap].filter(Boolean).join(" ");n.w=o.w;R.splice(i--,1);continue}
   // «نزلت من السلم»: up on it and down it, not away
   if(/^(trip|go)$/.test(o.k)&&/^[وف]?(?:نزلت|نزلنا|انزل|ننزل)$/.test(g(at))&&/^(?:من|علي|ال)?/.test(g(at+1))&&[1,2].some(q=>/^(?:ال)?(?:سلم|درج|سلالم)$/.test(g(at+q)))){const A=W.A.find(A=>/^(ladder|escalator|stairs)$/.test(A.k));if(A){o.k="climb";o.tgt=A;o.rel=null}}
   // «شبيت النار بالحطب»: the fire that is there
   if(/^(switch|burn|heat|blow|put|throw)$/.test(o.k)&&(!o.tgt||o.tgt===W.focus||o.tgt.k==="fire_pit")&&[1,2,3].some(q=>/^(?:ال|لل)?(?:نار|جمر|فحم|حطب|شبه)$/.test(g(at+q))&&!acts.some(a=>a.w>at&&a.w<=at+q))){const A=W.A.find(A=>/^(fire_pit|grill|campfire)$/.test(A.k));if(A){o.tgt=A;o.lit=1;if(o.k==="switch"&&o.it&&/حطب|خشب|فحم|ورق|كرتون|wood|coal|paper/i.test(o.it.label||"")){o.k="put";o.rel="on"}}}
   // «كسرت الباب ودخلت»: in through that one
   if(/^(insert|enter)$/.test(o.k)&&!o.it&&!o.rig&&i&&R[i-1].tgt&&!R[i-1].by&&!R[i-1].tgt.per&&/^(smash|open|hit|kick|push|pull|remove|cut|repair)$/.test(R[i-1].k)&&!obs.some(q=>q.w>at&&q.w<=at+3))o.tgt=R[i-1].tgt;
   // («حجزت الموقف بالكرتون»: on the ground of it, not on a car)
   if(o.k==="put"&&!o.rel&&/^[وف]?(?:حجز|احجز|نحجز)/.test(g(at)))o.rel="floor";
   // the same deed twice on the same thing, once with nothing in his hands
   if(n&&mine(n)&&n.k===o.k&&n.tgt===o.tgt&&(!n.it||!o.it||n.it===o.it)&&!n.rel===!o.rel&&!n.th&&!o.th&&!/^(trip|fetch|say|ride|climb)$/.test(o.k)){o.it=o.it||n.it;R.splice(i+1,1);i--}}
  // («صاحبي يوصلني»: the car that pulls up is his friend's)
  if(text!==text0&&/وصل(?:ني|نا)/.test(text0)&&/وركبت السيارة/.test(text))return R.filter(o=>!(o.by&&!o.rig&&/^(go|push)$/.test(o.k)));
  return R};
 /* his steps and everybody else's, in the order they were said; as many as a film of fifty seconds holds */
 const join1=(p,o)=>{p.cap=[p.cap,o.cap].filter(Boolean).join(" ");return true},BACKW=/^[وف]?(?:[اني]?رجع|عدت|عدنا|came|come|return)/;
 const tidy=R=>{const L=[];for(const o of R){const p=L[L.length-1];if(p&&!p.by&&!o.by&&!o.it&&(p.k==="ride"&&o.k==="ride"&&!o.bring&&(!o.tgt||!p.tgt||o.tgt===p.tgt)||p.k==="ride"&&o.k==="trip"&&!o.dest&&/^[وف]?(?:[اني]?طلع|[اني]?مشي|[اني]?نطلق|انطلق|هرب|left|go|went|drove)/.test(ws[Math.floor(o.w+.001)].w)&&!(p.tgt&&p.tgt.c)||p.k==="seek"&&o.found||/^(trip|fetch)$/.test(p.k)&&o.k==="trip"&&BACKW.test(ws[Math.floor(o.w+.001)].w))&&join1(p,o))continue;if(p&&p.k==="write"&&o.w<=p.upto&&!o.by)continue;if(p&&p.k==="trip"&&p.via&&!p.dest&&!o.by&&/^(trip|ride)$/.test(o.k)&&!o.tgt){p.dest=o.dest||"";join1(p,o);continue}L.push(o)}return L};
 // «ركبت التاكسي»: what he rides, if it is here; else it comes first
 function rideWhat(o,at){const L=noun(at,RIDEON,2);if(typeof CM==="undefined")return;if(!L.length||/^(?:في|علي|مع|عند|ب|ل|من)?(?:ه|ها|هم|هن)$|^(?:it|him|her|them)$/.test(ws[L[0]].w)){const e=EV.filter(v=>v.k==="come"&&v.w<at&&CM.rides(v.c)).pop();if(e&&!(o.tgt&&!o.tgt.per))o.tgt={c:e.c};return}let q=null;try{q=WHO.noun(ws,L[0],true)}catch(e){}const key=q&&(q.c||q.k)||kindAt(L[0]);if(!key){if(!o.tgt)o.no=1;return}
  const A=!(q&&q.c)&&(W.A.find(A=>A.k===key)||LIKER[key]&&W.A.find(A=>LIKER[key].test(A.k)))||null;if(A&&CM.rides(A.k)){o.tgt=A;return}
  if(CM.rides(key)){if(/^(bike|motorbike|cart)$/.test(key)){o.tgt=null;o.th=key;return}if(W.env&&W.env.indoor&&!(CM.SEATS[key]&&/^(animal)$/.test(SSPEC.FAMOF[key]||""))&&!/^(horse|cow|lion)$/.test(key)&&!CM.AIRS.test(key)){o.k="trip";o.tgt=null;o.via=bareW(W0[L[0]]);return}o.tgt={c:key};o.bring=key;return}
  if(A&&(CW.CLIMB.test(A.k)||CW.SEAT.test(A.k))){o.k=CW.SEAT.test(A.k)?"sit":"climb";o.tgt=A;return}if(!o.tgt)o.no=1}
 const RIDEON=/^(الي|الى|علي|علا|ل|من|في|فوق|ظهر|عند|بسرعه|لي|لنا|معه|معهم|انا|احنا|to|the|a|an|my|his|her|our|some|in|into|on|onto|up|back|of|quickly)$/;
 /* the place he named for the thing in his hands; «جبت لوح وحطيته تحت الكفر»: it is the plank he puts there */
 const place=R=>{let li=null;R.forEach(o=>{if(o.by||o.k==="come")return;const at=o.w>=0&&o.w<1e4?Math.floor(o.w+.001):-1;if(o.rig)return;if(o.un||at<0){if(o.it&&!o.it.quiet)li=o.it;return}
  const x=o.it?its.find(q=>q.p===o.it):null,e=C[cw[at]].e;let b=e;its.forEach(q=>{if(q!==x&&q.w>at&&(!x||q.w>x.w)&&q.w<=b)b=q.w-1});acts.forEach(q=>{if(q.w>at&&q.w<=b&&q.w!==(x?x.w:-1)&&!(o.w0>=0))b=q.w-1});
  if(!o.it&&li&&PLK.test(o.k)&&/.{2}(ه|ها|هم|هن)$/.test(ws[at].w)||!o.it&&li&&PLK.test(o.k)&&/^(it|them)$/.test((ws[at+1]||{}).w||""))o.it=li;
  if(o.it&&!o.it.quiet)li=/^(pour|spray|fill)$/.test(o.k)?null:o.it;const nv=!C[cw[at]].a.length;if(!o.it||!nv&&!PLK.test(o.k))return;const p=placeOf(ws,x&&x.w>=0&&x.w<at?x.w:at,b,x?x.w:-1,x?x.n:0,obs,i=>brk(i),W.A.filter(A=>A.fam==="vehicle"));if(!p)return;
  if(nv&&RELW(ws[p.w].w)){o.k="put";o.cap=words(cw.indexOf(cw[at]),b)}
  if(o.k==="give"&&!(p.A&&!p.A.per)&&!/^(under|beside|behind|front|between|floor)$/.test(p.rel))return;if(/^(cover|lift|open)$/.test(o.k)&&/^(on|in)$/.test(p.rel))return;if(/^(cover|lift)$/.test(o.k))return;
  if(o.k==="use"&&/^(on|in)$/.test(p.rel)&&!/^(?:فوق|داخل|inside|into)/.test(ws[p.w].w))return;if(p.self){o.rel=p.rel==="on"?"self":"floor";o.tgt=o.tgt||null;return}
  if(p.lost&&/^(on|in|beside)$/.test(p.rel)&&!/^(?:فوق|داخل|جنب|جانب|يم|beside|next|near|inside)/.test(ws[p.w].w))return;
  if(/^(repair|fill|remove)$/.test(o.k)&&!nv&&!RELW(ws[p.w].w))return;if(nv&&!RELW(ws[p.w].w)&&!/^(put|hang|throw|insert|use)$/.test(o.k))return;
  o.rel=p.rel;if(p.part)o.part=p.part;if(p.A)o.tgt=p.A;if(p.B)o.tgt2=p.B;o.pw=words(p.w,Math.max(p.w,p.e||p.w)).replace(/^و(?=تحت|فوق|جنب|داخل|قدام|بين|في |على )/,"")});return R};
 /* «ناديت العامل يحط الثلاجة فوق السيارة»: what somebody else takes, and where he puts it. «ويحطها» is what he has just taken */
 const hefts=(v,E)=>{if(typeof CRG==="undefined"||!v.by||Array.isArray(v.by)||!(v.by.c||v.by.i!=null)||!/^(put|hang|throw|move|give|bring|take|lift|repair|fetch|insert|stick)$/.test(v.k)||!(v.w>=0&&v.e>v.w))return null;
  const w0=(ws[v.w]||{}).w||"";if(v.k==="repair"&&!/رجع|عيد/.test(w0))return null;const p=placeOf(ws,v.w,v.e,-1,0,obs,i=>brk(i),W.A.filter(A=>A.fam==="vehicle"));if(!p||!p.A||p.A.per||p.lost||!/^(on|in|under|beside|behind|front|against|hang)$/.test(p.rel||""))return null;
  const n=obs.filter(o=>o.w>v.w&&o.w<p.w&&o.A!==p.A&&!o.A.per).pop(),l=E.filter(e=>e.by&&e.to&&e.to.i!=null).pop(),a=n?n.A:/.{2}(ه|ها)$/.test(w0)?v.to&&v.to.i!=null&&W.A[v.to.i]!==p.A?W.A[v.to.i]:l?W.A[l.to.i]:null:null;
  return a&&a!==p.A&&!a.per&&!(v.by.i!=null&&(W.A[v.by.i]===a||W.A[v.by.i]===p.A))?{a,b:p.A,rel:p.rel==="under"?"beside":p.rel}:null};
 const done0=L=>{if(typeof CRG!=="undefined")L=CRG.relate(L,{ws,obs,its,acts,EV,W,low,quiet:QUIET,brk,words,W0});let R=place(tidy(L.map(o=>o.rig?o:enrich(o)).filter(o=>VB[o.k]&&(!(o.k==="use"&&!o.it)))));const E=[],cap=v=>v.a>=0?words(v.a,v.e):"";
  EV.forEach(v=>{if(v.by==="hero")return;if(v.k==="come"){const l=E[E.length-1];if(l&&l.k==="come"&&!R.some(o=>o.w>l.w&&o.w<v.w)){l.cs.push(v.c);if(v.said||!l.cap)l.cap=cap(v)||l.cap;l.w=v.w;return}E.push({k:"come",cs:[v.c],cap:cap(v),w:v.w});return}
   const h=hefts(v,E);if(h){if(h.a.i<nA&&!E.some(e=>e.by&&e.k==="lift"&&e.to&&e.to.i===h.a.i&&e.w>v.w-9))E.push({k:"lift",by:v.by,to:{i:h.a.i},cap:cap(v),w:v.w-.1});E.push({k:v.k,rig:"heft",a:h.a,b:h.b,tgt:h.a,who:v.by,it:null,rel:h.rel,cap:cap(v),w:v.w});return}
   E.push({k:v.k,by:v.by,to:v.to||null,cap:cap(v),w:v.w,auto:v.auto?1:0,called:v.called?1:0});
   if(typeof CRG!=="undefined"&&!v.auto&&v.to&&v.to.i!=null&&v.by&&!Array.isArray(v.by)&&(v.by.c||v.by.i!=null)&&/^(freeze|melt|grow|shrink|squash|paint|flip|vanish)$/.test(v.k)&&W.A[v.to.i]&&v.to.i!==v.by.i){let col=null;for(let i=Math.max(0,v.w);i<=v.e&&col==null;i++)col=CRG.colOf(ws[i].w);E.push({k:v.k,rig:"works",do:v.k,a:W.A[v.to.i],b:null,tgt:W.A[v.to.i],who:v.by,it:null,col,cap:cap(v),w:v.w})}});
  R.forEach((o,i)=>{if(o.k!=="trip"||o.by||i&&R[i-1].k==="ride")return;const e=E.filter(e=>e.k==="come"&&e.w<o.w).pop();if(e&&e.cs.includes("taxi")&&!R.some(q=>q.w>e.w&&q.w<o.w))R.push({k:"ride",it:null,tgt:{c:"taxi"},cap:o.cap,w:o.w-.2})});R.sort((p,q)=>p.w-q.w);
  if(W.env&&W.env.indoor)R.forEach(o=>{if(o.k!=="trip"||o.by||o.via)return;const e=E.filter(e=>e.k==="come"&&e.w<o.w&&e.cs.includes("taxi")).pop();if(!e)return;const nm=(EV.find(v=>v.k==="come"&&v.c==="taxi")||{}).nm;o.via=nm?bareW(W0[nm.w]):"تاكسي";e.cs=e.cs.filter(c=>c!=="taxi");for(let i=E.length;i--;)if(E[i].by&&E[i].by.c==="taxi")E.splice(i,1);if(!e.cs.length)E.splice(E.indexOf(e),1);for(let i=R.length;i--;)if(R[i].k==="ride"&&R[i].tgt&&R[i].tgt.c==="taxi")R.splice(i,1);if(!R.some(q=>q.k==="call"))R.push({k:"call",it:null,tgt:null,cap:e.cap,w:e.w})});R.sort((p,q)=>p.w-q.w);
  // («it», right after he brought something: that one)
  {let g=null,li=null,lr=0;R.forEach(o=>{if(o.k==="fetch"&&o.th)g=o;else if(g&&o.ref)o.own=1;else if(o.tgt||o.it)g=null;
   // («جبت كرسي وجلست عليه»: on that chair, not on the floor with the chair in his hand)
   if(!o.it&&!o.own&&li&&(VB[o.k]||{}).m==="on"&&o.k!=="ride"&&(o.ref||!o.tgt&&!lr)&&!(o.tgt&&CW.CLIMB.test(o.tgt.k))&&!(o.tgt&&CW.SEAT.test(o.tgt.k)))o.it=li;if(o.it&&!o.it.quiet){li=o.it;lr=o.rel?1:0}})}
  R.forEach(o=>{if(!o.bring)return;const e=E.find(e=>e.k==="come"&&e.cs.includes(o.bring));if(e){if(e.w>o.w){e.w=o.w-.3;e.cap=o.cap}return}E.push({k:"come",cs:[o.bring],cap:o.cap,w:o.w-.3})});
  // (whoever came to be ridden has nothing else to do first)
  for(let i=E.length;i--;)if(E[i].auto&&E[i].by&&E[i].by.c&&R.some(o=>o.k==="ride"&&(o.tgt?o.tgt.c===E[i].by.c:!o.no)))E.splice(i,1);
  lent.forEach(({x,v,j})=>{const b=bys(v)[0],m=b&&b.c?(WHO.info(b.c)||{}).m:null,A=b&&b.i!=null?W.A[b.i]:null,man=m==="man"||A&&A.per;E.push({k:man?"give":nat(x.p),it:x.p,tgt:man?A||{c:b.c}:null,cap:words(x.w,x.w+x.n-1,x.p),w:v.w-.2+j*.01})});
  // (who came, by the name he gave them: «غيمة», «ربعي», «عيال الحارة»)
  const said={};EV.forEach(v=>{if(v.k!=="come"||!v.nm)return;const {w,n,wa,by,al}=v.nm,W0=ow.length===ws.length?ow:ws.map(q=>q.w),L=W0.slice(w,w+n);if(!L.length)return;let a=L[0];if(/^[a-z]/i.test(a)){said[v.c]=L.join(" ");return}
   if(wa)a=a.replace(/^[وف](?=..)/,"");if(by)a=a.replace(/^لل(?=..)/,"ال").replace(/^[بلك](?=..)/,"");L[0]=a;said[v.c]=L.join(" ").replace(/[^\p{L}\p{N}\p{M} ]/gu,"").trim()});
  const LONG=o=>/^(trip|fetch|ride)$/.test(o.k)?8:/^(build|write|swim|crawl|move|expel)$/.test(o.k)?6.4:5.4;R.said=said;if(!E.length){for(let i=R.length;i--&&R.reduce((s,o)=>s+LONG(o),0)>43;)if(!R[i].it||R[i].it.quiet)R.splice(i,1);return R.slice(0,7)}
  R=R.concat(E).sort((p,q)=>p.w-q.w||(q.k==="come"?1:0)-(p.k==="come"?1:0));
  const pay=o=>o.k==="come"?3.6:o.k==="go"?2.4:o.by?4.5:LONG(o),sum=()=>R.reduce((s,o)=>s+pay(o),0),drop=f=>{for(let i=R.length;i--&&sum()>39;)if(f(R[i],i))R.splice(i,1)},last=()=>R.filter(o=>o.by&&o.k!=="go").pop();
  drop(o=>o.k==="go"&&o.called);drop(o=>o.un);drop(o=>o.by&&o!==last()&&/^(laugh|clap|cheer|dance|look|cry|sing|panic|angry|film|jump)$/.test(o.k));drop(o=>o.by&&o!==last());drop(o=>o.k!=="come"&&!o.by&&!o.it);drop(o=>o.k!=="come"&&!o.by);R.said=said;return R},done=L=>{const R=shape(done0(L));if(!ws.length)return R;const m=miss(R);R.miss=m.map(i=>W0[i]);if(!steps)return R;const own=W.A.slice();W.A.length=nA;const Z=steps();if(Z&&(m.length||!R.some(o=>!o.un)||more(Z,R,k=>own.slice(0,nA).some(A=>A.k===k)||k[0]==="#"||!(SSPEC.FAMOF[k]||typeof ODD!=="undefined"&&ODD.KINDS.has(k)||typeof WHO!=="undefined"&&WHO.CAST[k])||typeof CRG!=="undefined"&&ws.some((q,i)=>(CRG.kindFor(q.w,(ws[i+1]||{}).w,W)||{}).k===k)))){Z.miss=R.miss;Z.ai=1;Z.said=Z.said||{};return Z}W.A.length=0;own.forEach(A=>W.A.push(A));return R};
 // (steps written for it by the server: taken where his own words leave something unread here, see «miss»)
 const steps=plan&&Array.isArray(plan.steps)&&plan.steps.length&&typeof CRG!=="undefined"?()=>{const L=CRG.direct(plan,{W,its,props,text,quiet:QUIET,VB});return L&&L.length?L:null}:null;if(steps&&!plan.ai){const L=steps();if(L)return L}
 /* the words of the plan that no step has used: a noun it does not know, a verb it does not know. None: it is all there */
 const miss=R=>{NOWR=R;const ok=new Set(),run=(a,b)=>{for(let i=Math.max(0,a);i<=b&&i<ws.length;i++)ok.add(i)};acts.forEach(a=>ok.add(a.w));its.forEach(x=>{if(x.w>=0)run(x.w,x.w+x.n-1)});obs.forEach(o=>{if(!o.A.ext||/^(puddle|dune|food)$/.test(o.A.k)||R.some(r=>r.a===o.A||r.b===o.A||r.tgt===o.A||r.tgt2===o.A||r.w===o.w))ok.add(o.w)});
  EV.forEach(v=>{if(v.w>=0)ok.add(v.w);if(v.nm)run(v.nm.w,v.nm.w+v.nm.n-1);if(v.told&&v.a>=0)run(v.a,v.e)});if(who){who.own.forEach(i=>ok.add(i));who.take.forEach(i=>ok.add(i))}
  R.forEach(o=>{if(o.w>=0&&o.w<1e4&&(o.say||/^(say|shout|order|write|trip|fetch|build|become|sing|pray|sorry|read|seek|calm|expel|ride|swim|fly|pay|come)$/.test(o.k)||o.rel||o.pw)){const a=Math.floor(o.w+.001);if(a<ws.length)run(a,C[cw[a]].e)}});
  let why=-1;const L=[];ws.forEach((q,i)=>{const w=q.w,b=w.replace(/^[وف](?=...)/,"");if(why>=0&&cw[i]!==why)why=-1;if(FORIT.test(b))why=cw[i];if(why>=0||ok.has(i)||w.length<3||/^\d+$/.test(w)||RELW(w)||LOOSE.test(w)||SEPW.test(w)||SAYTO.test(w)||TOSK.test(w)||NOWH.test(w)||HIMIT.test(w)||ONE.test(w)||HOW.test(b)||ACHE.test(b)||HOW.test(b.replace(/^ال/,""))||GROUND.test(w)||LEX.stop&&LEX.stop(b)||typeof CRG!=="undefined"&&(CRG.filler(w)||CRG.colOf(w)!=null)||SHOWN(w,i))return;L.push(i)});return L},
 /* (named again, «استبدل الثلاجة بثلاجة»; or a part of what is there, «باب الثلاجة») */
 SHOWN=(w,i)=>{if(PARTS.some(p=>p[1].test(w))&&obs.some(o=>o.w===i+1))return true;let k=null;try{k=SSPEC.kindOf(w)}catch(e){}return!!k&&NOWR.some(r=>r.th===k||[r.a,r.b,r.tgt,r.tgt2].some(A=>A&&A.k===k))};let NOWR=[];
 const ops=[];let lastV=null;const named=its.some(x=>x.w>=0);
 if(!named&&its.length&&acts.length){
  // (each verb takes the item made for it, «اتصلت» the phone; an item left over does what it is for, not what the phone did)
  acts.forEach((a,i)=>{if(i>=its.length)return;const j=its.findIndex((x,n)=>n>=i&&nat(x.p)===a.k);if(j>i)its.splice(i,0,its.splice(j,1)[0])});
  its.forEach((x,i)=>{let k=acts[i%acts.length].k;if(i>=acts.length&&/^(call|shout|sing|dance|pray|jump|run|laugh|cry|cheer|clap|look|say)$/.test(k))k=nat(x.p);if(k==="use")k=nat(x.p);const a=acts[i%acts.length];ops.push({k,it:x.p,tgt:obs.length?obs[obs.length-1].A:null,cap:words(a.w,C[cw[a.w]].e),w:a.w+(i>=acts.length?.05*i:0)})});
  acts.slice(its.length).forEach(a=>ops.push({k:a.k,it:null,tgt:null,cap:words(a.w,C[cw[a.w]].e),w:a.w}));return done(ops)}
 // «غطيت العامل وربطته»: «ـه» is whoever (or whatever) he named last
 const REF=/^(علي|ل|في|مع|من|جنب|فوق|تحت|حول|قدام|ورا|عند)(ه|ها|هم)$|^(him|her|it|them)$/,refs=q=>{const k=cw.indexOf(q.k);for(let i=k;i<=q.e;i++)if(REF.test(ws[i].w)||q.a.some(a=>a.w===i)&&/.{3}(ه|ها|هم)$/.test(ws[i].w))return true;return false};let lastT=null;
 /* «اربط السيارة بالعمود ثم أسحبها»: «ـها» is the car, not the pole. The last thing named that the pronoun fits */
 const HIST=[],FEM=w=>/ه$|..اء$|^(?:ال)?(?:نار|شمس|ارض|سما|ام|بنت|عروس|جمال|كفرات)$/.test(w),fits=q=>{if(!lastT)return null;let g="";for(let i=Math.max(0,cw.indexOf(q.k));i<=q.e&&!g;i++){const m=/^(?:علي|ل|في|مع|من|جنب|فوق|تحت|حول|قدام|ورا|عند)(ها|ه)$/.exec(ws[i].w)||q.a.some(a=>a.w===i)&&/.{3}(ها|ه)$/.exec(ws[i].w);if(m)g=m[1]}if(!g)return lastT;const F=g==="ها",l=HIST[HIST.length-1];if(!l||FEM(l.f)===F)return lastT;for(let i=HIST.length;i--;)if(FEM(HIST[i].f)===F&&!HIST[i].A.per)return HIST[i].A;return lastT};
 // («غطيت البردان ببطانية»: with what, not whom)
 const WITH=i=>{const m=/^[وف]?ب(.{3,})$/.exec(ws[i].w);if(!m)return false;let a=null,b=null;try{a=SSPEC.kindOf(m[1]);b=SSPEC.kindOf(ws[i].w)}catch(e){}return!!a&&a===b};
 C.forEach((q,ck)=>{q.k=ck;const v=q.a[0]?q.a[0].k:null,n0=ops.length;/* («أنزع المكيف من الجدار»: the air conditioner, not the wall) */const qw=q.o.filter(o=>!WITH(o.w)),qf=qw.filter(o=>!(o.w>0&&/^(?:من|from)$/.test(ws[o.w-1].w)&&qw.some(p=>p!==o&&p.w<o.w&&p.A!==o.A&&q.a[0]&&p.w>q.a[0].w&&!p.A.per))),qo=qf,tgt=qo.length?qo[qo.length-1].A:lastT&&q.e>=0&&refs(q)?fits(q):null;if(qo.length){lastT=tgt;qo.forEach(o=>HIST.push({A:o.A,f:ws[o.w].w}))}
  if(q.inst){ops.push({k:v,it:q.i[0].p,it2:q.i[1]?q.i[1].p:null,tgt,cap:words(q.span[0],q.span[1]),w:q.span[0]});q.i.slice(2).forEach((x,j)=>{let k=nat(x.p);ops.push({k,it:x.p,tgt,cap:words(x.w,j+3<q.i.length?q.i[j+3].w-1:q.e,x.p),w:x.w})})}
  else if(q.i.length){q.i.forEach((x,j)=>{let k=v||lastV||nat(x.p);if(k==="use")k=nat(x.p);const vb=j===0&&q.a[0];ops.push({k,it:x.p,tgt,cap:words(vb?Math.min(vb.w,x.w):x.w,j+1<q.i.length?q.i[j+1].w-1:q.e,vb&&vb.w<=x.w?null:x.p),w:vb?Math.min(vb.w,x.w):x.w,also:vb&&join.has(vb.w)?1:0})});
   q.a.slice(1).forEach(a=>ops.push({k:a.k,it:null,tgt,cap:words(a.w,q.e),w:a.w}))}
  else q.a.forEach(a=>ops.push({k:a.k,it:null,tgt,cap:words(a.w,q.e),w:a.w}));
  if(!qo.length&&q.e>=0&&refs(q))for(let i=n0;i<ops.length;i++)ops[i].ref=1;
  if(v)lastV=q.a[q.a.length-1].k});
 // picked but never named: the verbs said go to them in turn, else what each one is for
 its.filter(x=>x.w<0).forEach((x,i)=>{let k=nat(x.p);const a=LEX.byK[k];
  // (a phone nobody mentioned rings for help before the help comes; anything else is used before the others set to work: theirs is the finish)
  const c1=EV.find(v=>v.k==="come"),a1=EV.find(v=>!/^(come|go)$/.test(v.k)&&v.by!=="hero"),w=k==="call"&&c1&&!ops.some(o=>o.k==="call")?c1.w-.6:a1&&a1.w<1e5?a1.w-.3:1e5;
  ops.push({k,it:x.p,tgt:null,cap:(a?a.l+" ":"")+x.p.label,un:1,w:w+i*.01})});
 // an umbrella that is opened (or used, held, lifted) goes up over his head
 // («غطيتها بالقصدير», «بقماش أزرق»: that stuff, in that colour)
 ops.forEach(o=>{if(o.k!=="cover"||o.it||!(o.w>=0)||o.w>1e4)return;const at=Math.floor(o.w+.001);for(let i=at+1;i<=at+5&&ws[i]&&!acts.some(a=>a.w===i);i++){const m=/بلاستيك|نايلون|plastic|nylon/.test(ws[i].w)?0xbfe0f0:/قصدير|foil|tin/.test(ws[i].w)?0xc3cad4:/شاش|مناديل|كلينكس|^(?:ب|بال)?ورق|gauze|paper/.test(ws[i].w)?0xf3f0e6:typeof CRG!=="undefined"?CRG.colOf(ws[i].w):null;if(m!=null)o.tint=m}});
 ops.forEach(o=>{if(o.it&&/^(open|use|hold|lift|cover|put|hang)$/.test(o.k)&&/مظل|شمسي|umbrella|parasol/i.test(o.it.label||"")&&!(o.k!=="open"&&o.k!=="use"&&o.tgt&&!o.tgt.per))o.k="shade"});
 // a verb that needs a thing and has none borrows the item in hand; «use» with nothing at all is dropped
 return done(ops)}
/* ============ GEAR: an item that becomes part of the set while he uses it ============
   · something to get up on or sit down on (the ladder, the chair, the box): he sets it down beside him at its real size and uses it;
   · «rise»: the item carries him: a balloon or an umbrella by the hand, anything else as a flying board under his feet.
   Every place is searched for the whole business at once: the thing standing there, him beside it putting it down, him on it (or up in the
   air), so nothing ever touches anything. No room at all: he acts it out with the item in his hands. */
const FLOATS=/بالون|مظل|شمسي|balloon|umbrella/i;
/* a place for the thing near what it is for, him on it (pose pz), and beside it, on foot, the place he sets it down from
   (to sit down he walks round to its front, turns to us and sits back onto it) */
const tried=(vr,x,z,sd)=>vr.some(q=>Math.hypot(q.x-x,q.z-z)<(q.sd===sd?.75:.2));
function placeGear(W,G,HI,T,f,from,op,vr){const sit=op==="sit",lad=G.gk==="ladder",pz=sit?(G.top<.72?"sitf":"sit"):lad?"wave":"cheer",dy=sit?(pz==="sit"?.38:.03):0,oz=G.gk==="chair"?.1:G.gk==="cushion"?.16:0;
 if(G.top>(sit?1.5:2.6))return null;HI.R.seat=Math.max(0,G.top-dy);
 const from0=sit?"stand":"hop",SPS=[W.poseSl(HI,pz),W.blendSl(HI,from0,pz),W.blendSl(HI,pz,from0)],PUT=W.actSl(HI,"put"),HP=W.actSl(HI,"hop"),ST0=W.poseSl(HI,"stand"),near=(A,d)=>W.spots(A,{d,from,n:24}),R=Math.hypot(G.fp.x1-G.fp.x0,G.fp.z1-G.fp.z0)/2,at=(x,z,a)=>{G.x=x;G.z=z;G.yaw=a};
 const lane=[];for(let k=0;k<30;k++)lane.push({x:cl(W.box(T).x+(k%2?-1:1)*(1.4+(k>>1)*.6),-8.6,8.6),z:W.ST.lane-.4-(k%3)*.5});
 for(const c of near(T,Math.max(.5,R-.2)).concat(T!==f?near(f,Math.max(.5,R-.2)):[],lane))for(const sd of from.x<=c.x?[-1,1]:[1,-1]){
  const a=lad?sd*PI/2:0;at(c.x,c.z,a);if(!W.posedFree(c.x,c.z,a,G.sl))continue;
  const on={x:c.x,z:c.z+oz,y:G.top};if(!SPS.every(sl=>W.posedFree(on.x,on.z,0,sl,[],Math.max(0,on.y-dy))))continue;
  const q=sit?{x:c.x,z:c.z+W.ext(W.box(G),0,1)+W.ST.r+.24}:null;if(q&&!W.posedFree(q.x,q.z,0,ST0))continue;
  const e=W.ext(W.box(G),1,0);for(const dz of sit?[.4,.7,.1]:[0,.4,-.4,.8]){const s={x:c.x+sd*(e+.62),z:c.z+dz},ya=Math.atan2(c.x-s.x,c.z-s.z);
   if(!W.free(s.x,s.z,.6,[])||!W.posedFree(s.x,s.z,ya,PUT)||W.cdist(W.box(G),s.x,s.z)<.5)continue;
   // (it grows: he steps back from it first, to where he has room to turn; to the front of a seat he goes round its corner, never across it)
   const l=Math.hypot(s.x-c.x,s.z-c.z)||1,k=W.ST.r-.5,b={x:s.x+(s.x-c.x)/l*k,z:s.z+(s.z-c.z)/l*k};if(!W.free(b.x,b.z,W.ST.r,[])||q&&!W.free(q.x,q.z,W.ST.r,[]))continue;
   if(sit){let air=true;for(const u of[.25,.5,.75,.92])air=air&&W.posedFree(c.x,q.z+(on.z-q.z)*u,0,SPS[1],[],Math.max(0,on.y-dy)*u+4*(on.y-dy<.4?.42:.2)*u*(1-u));if(!air)continue}   // (the little jump back onto it)
   if(!sit){const y2=Math.atan2(b.x-on.x,b.z-on.z),h=lad?.35:.5+on.y*.4;let air=true;for(let k=1;k<4&&air;k++)air=W.posedFree(on.x,on.z,y2*k/3,ST0,[],on.y);
    for(let k=1;k<=7&&air;k++){const u=k/7;air=W.posedFree(on.x+(b.x-on.x)*u,on.z+(b.z-on.z)*u,y2,HP,[],on.y*(1-u)+4*h*u*(1-u))}if(!air)continue}
   if(Math.hypot(from.x-s.x,from.z-s.z)>.05&&!W.path(from,s,[]))continue;if(tried(vr,c.x,c.z,sd))break;
   const via=q?{x:b.x,z:Math.max(b.z,q.z)}:null;return{x:c.x,z:c.z,yaw:a,on,s:{x:s.x,z:s.z,yaw:ya},b,sd,lad,q,via,pz,dy}}}
 return null}
/* a thing that hangs out of reach (the air conditioner on the wall, the chandelier): a ladder beside it, and he goes up and works on it with his hands
   on the thing itself. Every side of it is tried (from the side first: we see him and it), with the ladder, the way up, and the act up there all free */
const HIGH=(W,T)=>{if(!T||T.per||T.ani||T.gear||T.sup||T.fam==="vehicle"||/^(airballoon|kite|elevator|escalator|tree|palm|drone|cloud)$/.test(T.k))return false;const B=W.box(T);return B.y0>2.6&&B.y0<5.4},LADDER={id:"x:ladder",label:"سلّم",icon:"c_ladder",ext:1};
function placeLad(W,G,HI,T,PSS,gap,from,vr){const B=W.box(T),Y=G.top,lad=G.gk==="ladder",oz=G.gk==="chair"?.1:0,up=sl=>sl.map(q=>q?Object.assign({},q,{y0:q.y0+Y,y1:q.y1+Y}):q),ST0=W.poseSl(HI,"stand"),PUT=W.actSl(HI,"put"),HP=W.actSl(HI,"hop"),K=[];
 for(const a of[90,-90,68,-68,112,-112,45,-45,22,-22,0]){const sx=Math.sin(a*PI/180),cz=Math.cos(a*PI/180),e=W.ext(B,sx,cz)+1.9,x=B.x+sx*e,z=B.z+cz*e;K.push({x,z,s:Math.abs(Math.abs(a)-80)*.02+Math.hypot(from.x-x,from.z-z)*.12})}
 K.sort((a,b)=>a.s-b.s);const at=(x,z,a)=>{G.x=x;G.z=z;G.yaw=a};
 for(const [ps,sh] of PSS)for(const c of K){const r=W.approach(T,c,up(W.actSl(HI,ps)),gap,[],1);if(!r||r.short>sh||!W.posedFree(r.x,r.z,r.yaw,ST0,[],Y))continue;const x=r.x,z=r.z;
  for(const sd of x<B.x?[-1,1]:[1,-1]){const a=lad?sd*PI/2:r.yaw;at(x-Math.sin(r.yaw)*oz,z-Math.cos(r.yaw)*oz,a);if(tried(vr,x,z,sd)||!W.posedFree(G.x,G.z,a,G.sl))continue;const e=W.ext(W.box(G),1,0);
   for(const [dx,dz] of[[0,0],[0,.4],[0,-.4],[0,.8],[.3,.8],[0,1.2],[-.3,1.4],[-.7,1.6],[.4,0],[.4,-.6]]){const s={x:x+sd*(e+.62+dx),z:z+dz},ya=Math.atan2(x-s.x,z-s.z);if(!W.free(s.x,s.z,W.ST.r+.16,[])||!W.posedFree(s.x,s.z,ya,PUT)||W.cdist(W.box(G),s.x,s.z)<.5)continue;
    const l=Math.hypot(s.x-x,s.z-z)||1,k=W.ST.r-.5,b={x:s.x+(s.x-x)/l*k,z:s.z+(s.z-z)/l*k};if(!W.free(b.x,b.z,W.ST.r,[]))continue;const y2=Math.atan2(b.x-x,b.z-z);let air=true;
    for(let k=1;k<=7&&air;k++){const u=k/7;air=W.posedFree(x+(b.x-x)*u,z+(b.z-z)*u,y2,HP,[],Y*(1-u)+1.4*u*(1-u))}if(!air)continue;
    if(Math.hypot(from.x-s.x,from.z-s.z)>.05&&!W.path(from,s,[]))continue;return{x:G.x,z:G.z,yaw:a,on:{x,z,y:Y,yaw:r.yaw},P:ps,s:{x:s.x,z:s.z,yaw:ya},b,sd,lad}}}}
 return null}
/* the place he named, worked out in the set: where the thing stands (its foot, how it is turned), what has to be lifted for it and how
   high, and where he stands to put it there. D: the measures of the thing (cine3d.js).
     under    flat under it: what stands on the floor is lifted and set down on it; under a car it goes under the wheel; a big thing under
              something heavy is pushed up against its foot; under what stands on legs (or hangs) it just stands on the floor there
     beside, front, behind, between, floor: on the floor there, clear of everything, where we can see it
     in       down into it (a hole, a bucket, a pool)
   (on: the step's own way, on its real top) */
const BIG=T=>{const B=T.fp;return(B.x1-B.x0)*(B.z1-B.z0)*(B.y1-B.y0)};
function wheelOf(W,T){const R=T.I.R;if(!R||!R.wheels||!R.wheels.length||typeof MD3==="undefined")return null;const V=new MD3.T.Vector3();T.I.g.updateMatrixWorld(true);const L=R.wheels.map((w,i)=>{w.getWorldPosition(V);return{i,x:V.x,y:V.y,z:V.z}}),mz=Math.max(...L.map(q=>q.z));
 // (the flat one if we can see it, else the nearest to us; of two, the one toward the middle of the picture)
 return L.filter(q=>q.z>mz-.9).sort((a,b)=>(b.i===0&&/^flat$/.test(T.st0)?1:0)-(a.i===0&&/^flat$/.test(T.st0)?1:0)||Math.abs(a.x)-Math.abs(b.x))[0]}
function placeItem(W,HI,T,op,D,from,vr,PZ){const rel=op.rel,B=W.box(T),b=D.box,w0=b.x1-b.x0,d0=b.z1-b.z0,h0=b.y1-b.y0,ST=W.ST,car=T.fam==="vehicle",dirx=(x,z)=>W.ext(B,x,z);
 const foot=(x,z,a,s,y)=>({x,z,c:Math.cos(a),s:Math.sin(a),hx:w0*s/2,hz:d0*s/2,y0:(y||0)+.02,y1:(y||0)+h0*s});
 const fits=(q,ign)=>{const ex=W.ext(q,1,0),ez=W.ext(q,0,1);if(Math.abs(q.x)+ex>10.4||q.z+ez>4.3||q.z-ez<ST.z0-.2)return false;for(const A of W.A){if(W.FLAT.test(A.k)||ign&&ign.includes(A))continue;const m=W.sepA(null,null,0,0,[q],W.slabs(A));if(m&&m.o>.01)return false}
  if(W.put.length){const m=W.sepA(null,null,0,0,[q],W.put);if(m&&m.o>.01)return false}return true};
 const PSL=W.actSl(HI,PZ),SSL=W.poseSl(HI,"stand");
 // where he stands to reach it: beside it rather than between it and us, his feet clear of it, his hands over it
 const stand=(q,px,pz)=>{const C=[];for(let k=0;k<24;k++){const a=k/24*PI*2,sx=Math.sin(a),cz=Math.cos(a);for(const g of[.62,.8,1.05,1.35,1.7,2.1]){const e=W.ext(q,sx,cz)+g,x=q.x+sx*e,z=q.z+cz*e,ya=Math.atan2(px-x,pz-z),far=Math.hypot(px-x,pz-z);
    if(tried(vr,x,z,1))continue;C.push({x,z,yaw:ya,s:(cz>.7?2.8:cz>.4?1.3:0)+(cz<-.75?.7:0)+Math.abs(far-1.25)*.9+Math.hypot(from.x-x,from.z-z)*.12})}}
  C.sort((p,r)=>p.s-r.s);let n=0;for(const c of C){if(!W.free(c.x,c.z,.6,[])||W.cdist(q,c.x,c.z)<.5||!W.posedFree(c.x,c.z,c.yaw,PSL)||!W.posedFree(c.x,c.z,c.yaw,SSL))continue;const se=W.seen(c.x,c.z,[]);c.s+=(1-se)*2.5;c.ok=1;if(++n>9)break}
  for(const c of C.filter(c=>c.ok).sort((p,r)=>p.s-r.s))if(Math.hypot(from.x-c.x,from.z-c.z)<.05||W.path(from,c,[]))return c;return null};
 const out=(x,z,a,s,o)=>{const q=foot(x,z,a,s,(o&&o.y)||0),c=stand(q,x,z);return c?Object.assign({p:[x,(o&&o.y)||0,z],a,sc:s,q,s:c},o||{}):null};
 const long=w0>d0*1.6,yaws=long?[0,.35,-.35,PI/2]:[0,.3,-.3];
 // how much room there is under it over the foot of the thing (from the floor it stands on)
 const under=(q,y)=>{if(T.per&&!T.sup)return 0;T.I.g.updateMatrixWorld(true);let m=9;for(const u of[-.9,-.45,0,.45,.9])for(const v of[-.8,0,.8]){const lx=u*q.hx,lz=v*q.hz,h=W.ray(T,q.x+lx*q.c+lz*q.s,y-.04,q.z-lx*q.s+lz*q.c,0,1,0,6);if(h)m=Math.min(m,h.distance-.04)}
  // (a cabinet has no floor of its own that a ray would meet: walls on three sides are enough)
  if(m>.3){let n=0;const yy=y+Math.min(.3,h0*.5);for(const [dx,dz] of[[1,0],[-1,0],[0,1],[0,-1]]){const e=dirx(dx,dz)+.6,h=W.ray(T,B.x+dx*e,yy,B.z+dz*e,-dx,0,-dz,e);if(h&&h.distance<e-.1)n++}if(n>2)m=0}return m};
 if(rel==="under"&&T.per&&W.LYING.test(T.st0)&&!T.sup){const P=W.headP(T,T.st0),c=Math.cos(T.yaw),s=Math.sin(T.yaw),x=T.x+P[0]*c+P[2]*s,z=T.z-P[0]*s+P[2]*c,dx=x-T.x,dz=z-T.z,l=Math.hypot(dx,dz)||1,soft=/pillow|towel|shirt|cotton|teddy|bag$/.test(D.key||"");
  // (a pillow under his head: his head sinks into it; anything hard, he is lifted onto it a little)
  const sc=Math.min(1,.42/h0),q=out(x+dx/l*.12,z+dz/l*.12,Math.atan2(dx,dz)+(long?0:0),sc,{up:soft?.08:Math.min(.25,h0*sc*.6)});return q}
 if(rel==="under"){const y=T.sup?T.y||0:0;let C=[];
  if(car){const w=wheelOf(W,T),nx=Math.cos(T.yaw),nz=-Math.sin(T.yaw),sz=B.z;if(w&&h0<=.36&&!/^(jack|box|chair|bucket)$/.test(D.key||"")){const sg=(w.x-B.x)*nx+(w.z-B.z)*nz>0?1:-1;// under the wheel, sticking out past it so that we see it
     const a=T.yaw,push=Math.max(0,Math.min(.5,w0/2-.35)),up=Math.min(h0,.36)*.95;if(T.st0==="stuck"){const k=w0/2+.15,x=w.x+nx*sg*k,z=w.z+nz*sg*k+.15,q=foot(x,z,a,1,0);let hy=0;for(const u of[-.7,0,.7]){const h=W.rayAll(T,q.x+u*q.hx*q.c,3,q.z-u*q.hx*q.s,1.5);if(h!=null&&h<1.3)hy=Math.max(hy,h)}const c=out(x,z,a,1,{up,y0:hy,tilt:-sg*Math.sign(1)*-.16});if(c)return c}
     for(const k of[push,push*.5,0])C.push([w.x+nx*sg*k,w.z+nz*sg*k+.1,long?a:a,1,up])}
   // (the jack, the box: under its side, between the wheels)
   // (sunk to its belly there is no room under it: against its side by the wheel, standing on the sand heaped up round it)
   if(T.st0==="stuck"&&w)for(const dz of[.08,.25,.45])for(const dx of[0,.4,-.4,.8,-.8]){const x=w.x+nx*dx,z=B.z+dirx(0,1)+d0/2+dz,q=foot(x,z,0,1,0);let hy=9;for(const u of[-.7,0,.7])for(const v of[-.7,.7]){const h=W.rayAll(T,q.x+u*q.hx,3,q.z+v*q.hz);hy=Math.min(hy,h==null||h>1.4?0:h)}if(!fits(q,[T].concat(T.riders)))continue;const c=out(x,z,0,1,{up:0,y0:Math.max(0,hy-.03)});if(c)return c}
   const wz=w?w.z:B.z+dirx(0,1)-.3;for(const [dx,dz] of[[0,.0],[.5,0],[-.5,0],[.9,.1],[-.9,.1]])C.push([B.x+nx*dx,wz+dz-(Math.min(.25,d0*.3)),0,1,null]);C.push([B.x+nx*(dirx(nx,nz)+.1+w0/2),B.z+nz*(dirx(nx,nz)+.1+w0/2)+.4,0,1,0])}
  else{let big=BIG(T)>5.5&&!T.per?1:0;const hz=dirx(0,1),e=Math.min(hz*.35,.4);
   // (what stands on legs, or hangs, with room under it)
   for(const a of yaws.slice(0,1).concat(long?[PI/2]:[]))for(const dz of[hz*.3,0,hz*.6])C.push([B.x,B.z+dz,a,1,null]);
   // (nothing is heaved up onto a bucket, nor out of its own puddle: the thing goes to its foot)
   if(/^(leaking|flooded|burning|exploded)$/.test(T.st0)&&!T.per&&BIG(T)>2||BIG(T)>2.5&&!T.per&&h0>.45)big=2;if(big<2&&(!big||h0<=.36))C.unshift([B.x,B.z+(big?hz-d0*.2:0),0,1,-1]);if(T.per&&!T.sup)C.length=1}
  for(const [x,z,a,s0,up] of C){let sc=s0,q=foot(x,z,a,sc,y);if(up===-1||up===null){const r=under(q,y),h=h0*sc;if(h>r-.02){if(up===null&&!car)continue;const lim=car?.34:.5;if(h-r>lim){sc=Math.max(.5,(lim+Math.max(0,r))/h0);if(h0*sc-r>lim+.02)continue;q=foot(x,z,a,sc,y)}const u=Math.max(0,h0*sc-Math.max(0,r));const c=fitsUp(q,Math.max(u,Math.min(.5,h*.97)));if(c)return c}else{const c=fitsUp(q,r<.35?Math.min(.5,h*.97):0);if(c)return c}}
   else{const c=fitsUp(q,up);if(c)return c}
   function fitsUp(q,u){if(!fits(q,[T].concat(T.riders,T.sup||[],T.sup?T.sup.riders:[])))return null;return out(x,z,a,sc,{y,up:u})}}
  // nothing goes under it: up against its foot, in front
  op=Object.assign({},op,{rel:"front"});return near("front")}
 return near(rel);
 function near(rel){let P=[];const ex=w0/2,ez=d0/2,R=(dx,dz,a)=>{const l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,q=foot(0,0,a,1),e=W.ext(q,ux,uz);return[ux,uz,dirx(ux,uz)+e+.07]};
  const add=(dx,dz,g,lat)=>yaws.forEach(a=>{const [ux,uz,e]=R(dx,dz,a);P.push([B.x+ux*(e+g)-uz*(lat||0),B.z+uz*(e+g)+ux*(lat||0),a])});
  const wh=op.part==="wheel"&&car?wheelOf(W,T):null,sd=from.x<B.x?-1:1,nose=car||T.ani?[Math.cos(T.yaw),-Math.sin(T.yaw)]:T.per&&!T.sup?[Math.sin(T.yaw),Math.cos(T.yaw)]:[0,1];
  if(wh){const sg=rel==="behind"?-1:1;for(const g of[.75,.95,1.2])for(const dz of[0,.2])P.push([wh.x+nose[0]*sg*(g+ex),wh.z+nose[1]*sg*(g+ex)+dz,T.yaw])}
  if(rel==="between"&&op.tgt2){const B2=W.box(op.tgt2),dx=B2.x-B.x,dz=B2.z-B.z,l=Math.hypot(dx,dz)||1,e1=dirx(dx/l,dz/l),e2=W.ext(B2,dx/l,dz/l),m=(e1+(l-e2))/2/l;for(const k of[0,.5,-.5,1,-1,1.5])yaws.concat(PI/2).forEach(a=>P.push([B.x+dx*m,B.z+dz*m+k,a]))}
  else if(rel==="front")for(const g of[0,.2,.5,.9])for(const lt of[0,.5,-.5,1])add(nose[0],nose[1],g,lt);
  else if(rel==="behind"){for(const g of[0,.25,.6])for(const lt of nose[1]>.7?[dirx(1,0)*.9*sd+ex*.8*sd,-(dirx(1,0)*.9*sd+ex*.8*sd),0]:[0,.5,-.5])add(-nose[0],-nose[1],g,lt)}
  else if(rel==="floor"){for(const g of[.5,.9,1.4])for(const d of[[sd,.3],[-sd,.3],[0,1],[sd,1],[-sd,1]])add(d[0],d[1],g,0)}
  for(const g of[0,.2,.5,.9])for(const d of[[sd,0],[-sd,0],[sd,.6],[-sd,.6],[0,1]])add(d[0],d[1],g,0);
  let n=0;for(const [x,z,a] of P){const q=foot(x,z,a,1);if(!fits(q,[]))continue;const c=out(x,z,a,1,{});if(c)return c;if(++n>14)break}return null}}
/* the picture of where he put it: close, from whichever side nothing stands in front of it */
function placeShot(F,W,t,pl){const CK=mkCheck(F,W),q=pl.q,y0=pl.p[1]+(pl.y0||0),h=q.y1-q.y0,OB=F.cues.filter(c=>!W.FLAT.test(c.A.k)).flatMap(c=>CK.at(c,t)||[]),ex=W.ext(q,1,0),P=[];for(const u of[-.92,-.5,0,.5,.92])for(const v of[-1,1]){const lx=u*q.hx,lz=v*q.hz;P.push([q.x+lx*q.c+lz*q.s,y0+h*.6,q.z-lx*q.s+lz*q.c])}
 const l=[q.x,y0+Math.max(.55,h*.6),q.z];let best=null;for(const pt of[13,22,32,46])for(let k=-6;k<=6;k++){const y=k*11,d=Math.max(4.6,2.9+Math.max(ex,h)*2.1),s=aim(l,y,pt,d,30);if(W.env&&W.env.indoor&&(Math.abs(s.e[0])>14.4||s.e[2]<-6.4))continue;let n=Math.abs(k)*.06+(pt-13)*.014;P.forEach(p=>{if(OB.some(b=>through(b,s.e,p)))n+=1});
   // (nor anybody's legs filling half of it from close by)
   const lx=l[0]-s.e[0],lz=l[2]-s.e[2],ll=Math.hypot(lx,lz);F.cues.forEach(c=>{if(!c.A.per&&!c.A.ani||c.A.sup)return;const p=posAt(c,t),ax=p.x-s.e[0],az=p.z-s.e[2],al=Math.hypot(ax,az);if(al>ll+.2)return;const g=Math.acos(cl((ax*lx+az*lz)/(al*ll||1),-1,1));if(al<2.6&&g<1)n+=4;else if(g<.62)n+=(.62-g)*4*(1.3-al/ll)});if(!best||n<best.n-1e-6)best={n,y,pt,d}}
 return{P,a:aim(l,best.y-3,best.pt,best.d*1.06,30),b:aim(l,best.y+3,best.pt,best.d*.96,30),n:best.n}}
/* a place to take off from near the target: on foot, hopping, and at every height on the way up in the flying pose (with the board under
   him); and how far the flight can go: right over the problem and back if nothing up there is in the way */
function placeFlight(W,HI,T,f,from,P,B,vr){const SL=W.actSl(HI,P),HOP=W.actSl(HI,"hop"),HP=W.blendSl(HI,"hop",P),bs=B?B.sl:[],bt=bs.map(q=>q&&Object.assign({},q,{y0:q.y0-.26,y1:q.y1+.26})),dy=B?B.I.h:0,up=(x,z,a,y)=>W.posedFree(x,z,a,SL,[],y)&&(!B||W.posedFree(x,z,a,y-dy>.5?bt:bs,[],Math.max(0,y-dy)));   // (in the air the board is tilted toward us)
 const lane=[];for(let k=0;k<30;k++)lane.push({x:cl(W.box(T).x+(k%2?-1:1)*(1.4+(k>>1)*.6),-8.6,8.6),z:W.ST.lane-(k%3)*.5});let alt=null;
 for(const c of W.spots(T,{d:.8,from,n:24}).concat(T!==f?W.spots(f,{d:1.2,from,n:24}):[],lane)){const a=cl(Math.atan2(T.x-c.x,T.z-c.z)*.35,-.6,.6);
  if(!W.posedFree(c.x,c.z,a,HOP)||!W.posedFree(c.x,c.z,a,HP)||Math.hypot(from.x-c.x,from.z-c.z)>.05&&!W.path(from,c,[]))continue;let ok=true;for(const y of[dy,.6,1,1.4,1.8])if(!up(c.x,c.z,a,y)){ok=false;break}if(!ok)continue;
  const tb=W.box(T),Y=Math.max(1.8,(T.riders||[]).reduce((m,r)=>Math.max(m,W.box(r).y1),tb.y1)+.42+dy);let over=null;   // (over it and over whatever stands on it)
  // (he looks where he is flying: there, round in the air above it, and back)
  if(Y<=3.9){const a1=Math.atan2(tb.x-c.x,tb.z-c.z);over={x:tb.x,z:tb.z,y:Y,a1};for(let y=1.8;y<Y&&over;y+=.3)if(!up(c.x,c.z,a,y))over=null;for(let k=0;k<=10&&over;k++)for(const q of[a1,a1+PI])if(!up(c.x+(tb.x-c.x)*k/10,c.z+(tb.z-c.z)*k/10,q,Y)){over=null;break}
   for(let k=1;k<8&&over;k++)if(!up(tb.x,tb.z,a1+PI*k/8,Y)||!up(c.x,c.z,a1+PI*k/4,Y))over=null}
  const r={x:c.x,z:c.z,a,over,Y:over?Y:1.8,dy};if(tried(vr,c.x,c.z,over?1:0))continue;if(over&&vr.length<3)return r;if(over)r.over=null,r.Y=1.8;
  if(!alt){const sg=Math.sign(T.x-c.x)||1;for(const w of[.55*sg,-.55*sg,.3*sg,-.3*sg])if([.25,.5,.75,1].every(k=>up(c.x+w*k,c.z,a,1.8+.15*k))){r.sway=w;break}alt=r}}
 return alt}
function fix(W,plan,sc,opt){opt=opt||{};plan=plan||{};WW=W;const F=(FF=Film(W,"fix")),R=W.RES,f=W.focus,ST=W.ST,hero=W.hero,H=hero.A;
 const oc=["saved","absurd_win","chaotic_fail","backfire"].includes(plan.outcome)?plan.outcome:"chaotic_fail",win=oc==="saved"||oc==="absurd_win",h0=hsh((plan.text||"")+"|"+(sc&&sc.t||""));
 const props=(plan.props||[]).filter(p=>p&&p.id&&!/^k\d+$/.test(p.id)).slice(0,6);   /* (k0, k1…: words of his sentence the old flat stage drew as things. «رميت العظمة للكلب»: the dog is not in his hand) */
 let ops=readPlan(plan,W,props);
 // (he rang for help, it works, and nobody he named is seen to come: then a man comes and does it. A traffic light is not mended by a phone)
 if(win&&opt.help&&!f.per&&!f.ani&&ops.length<4&&(ops[ops.length-1]||{}).k==="call"&&!ops.some(o=>o.k==="come"||o.by)){const n0=W.A.length,P2=readPlan({text:String(plan.text||"اتصلت بالجوال")+"، وجا العامل وصلح المشكلة",outcome:plan.outcome},W,props);
  if(P2.some(o=>o.k==="come")&&P2.some(o=>o.by)){P2.forEach(o=>{if(o.k==="come")o.cap="وصلت الفزعة";else if(o.by)o.cap="العامل يصلّحها"});ops=P2}else W.A.length=n0}
 const said=ops.said||{};
 if(!ops.length)ops=props.slice(0,3).map(p=>{let k="use";try{k=LEX.afford(getItem(p.id)||{n:p.label})||"use"}catch(e){}return{k:VB[k]?k:"use",it:p,tgt:null,cap:"«"+p.label+"»"}});
 if(!ops.length)ops=[{k:"shout",it:null,tgt:null,cap:String(plan.text||"").slice(0,40)}];
 // (the missing one of a pair, found and put back: cine3d-tools.js)
 if(typeof CT!=="undefined"&&opt.thing)try{ops=CT.meet(CT.lost(ops,{W,f,win}),{W,f,win})}catch(e){console.warn("tools: "+(e&&e.stack||e))}
 // «ركبت السلم وصلحت الثريا»: the ladder (the chair) is how he gets to it: one deed
 {const hand=k=>(VB[k]||VB.use).m==="touch"&&k!=="kick"||/^(pour|fill)$/.test(k);for(let i=0;i<ops.length;i++){const o=ops[i],n=ops[i+1];if(o.k!=="climb"||o.by||o.rig||o.tgt&&W.CLIMB.test(o.tgt.k)&&!o.tgt.gear)continue;const T0=o.aim||o.tgt||f;
  if(o.then&&hand(o.then)&&HIGH(W,T0)){ops[i]=Object.assign({},o,{k:o.then,then:null,tgt:T0,lad:o.it||null,it:null});continue}
  if(n&&!n.by&&!n.rig&&hand(n.k)&&HIGH(W,n.tgt||f)&&!/^(under|beside|front|behind|between|floor|self)$/.test(n.rel||"")){n.lad=o.it||null;n.cap=[o.cap,n.cap].filter(Boolean).join(" ");n.w=o.w;ops.splice(i,1);i--}}}
 // (what he names and the scene has not stands in the set from the first picture on)
 if(typeof CRG!=="undefined")CRG.furnish(W,ops,opt,f);
 // (and what there was no room or no model for is not acted on)
 ops.forEach(o=>["a","b","tgt","tgt2"].forEach(k=>{const A=o[k];if(A&&typeof A==="object"&&!A.c&&!A.I){o[k]=null;if(o.rig&&!/^tgt/.test(k))o.rig=null}}));
 // items: one track each (hidden until it comes out of the hero's bag)
 // (what he only named in the plan, and what he brings from somewhere, is as real as what he picked)
 ops.forEach(o=>[o.it,o.it2,o.obj].forEach(p=>{if(p&&p.ext&&!props.some(q=>q.id===p.id))props.push(p)}));
 const IT={};props.forEach(p=>{IT[p.id]={p,keys:[{t:0,m:"hide"}]}});F.items=props.map(p=>IT[p.id]);
 const ik=(id,t,k)=>{const L=IT[id]&&IT[id].keys;if(!L)return;while(L.length>1&&L[L.length-1].t>t)L.pop();/* (an open umbrella stays open) */if(k.m==="hand"&&k.c===hc&&L.filter(q=>q.m!=="hide").pop()?.m==="shade")k={m:"shade"};L.push(Object.assign({t},k))};
 const fits0=id=>{try{return typeof fits==="function"&&fits(sc,id)}catch(e){return false}};
 /* ---- the cast: everyone as they are after the disaster ---- */
 W.A.forEach(A=>{const st=A.st0,c=cue(A,A.x,A.z,A.yaw,A.per?(A.sup&&!A.at?(st==="sitf"?"sitf":"sit"):st==="sit"&&!A.at?"sitf":st):A.ani?st:st,A.y);if(!A.per&&!A.ani)state(c,0,st,0);else if(A.per&&st==="stuck")state(c,0,"stuck",0);F.cues.push(c)});
 links(F,W,0);const hc=cue(H,-11,ST.lane,PI/2,"stand",0);F.cues.push(hc);if(W.dark)F.dim=[[0,1]];
 const cur0=A=>{const s=stepAt(F.cueOf(A).Q,1e8);return s?s.v:A.st0};
 const cur=A=>{const S=F.cueOf(A).S;return S.length?S[S.length-1].v:A.st0};   // (the state a thing is in by now)
 const fp=W.box(f),fC=[fp.x,cl(fp.y0+(fp.y1-fp.y0)*.55,.6,2.6),fp.z],ppl=W.A.filter(A=>A.per&&A!==f),all=[];W.A.forEach(A=>pts3(W,A).forEach(p=>all.push(p)));
 const yaw0=((h0%11)-5)*1.4,IN_=[[-6,0,ST.lane],[-6,3.4,ST.lane]],fit0=fitD(all.concat(IN_),yaw0,20,34),fitAll=fitD(castPts(W,IN_),yaw0,20,34);
 let t=0,m=9;F.meter.push([0,m]);
 /* 1) the clapper + establishing shot: the problem, as the players left it */
 F.clap=[0,1.05];F.snd(.55,"snap");
 const own=[f].concat(f.riders||[],f.sup||[]),e0=goodShot(W,[fit0.c[0]+1,fit0.c[1]*.6,fit0.c[2]],yaw0+8,26,fit0.d*1.08,34,own),e1=goodShot(W,[fitAll.c[0],fitAll.c[1]*.6,fitAll.c[2]],yaw0,20,fitAll.d*1.02,34,own);
 F.shots.push({t0:0,t1:2.6,a:e0,b:e1});
 /* 2) the hero walks in along the front, stops, looks at the problem: an idea */
 // his mark: left of the problem, free for him pointing and taking things out (nothing of a big tent or a flying thing there), reachable on foot
 let look=null,pth=null;{const yawTo=(x,z)=>Math.atan2(fp.x-x,fp.z-z),xs=[];for(let k=0;k<=24;k++)xs.push(cl(fp.x-4.2+(k%2?-(k+1)/2:k/2)*.5,-8.5,6));
  const PS=["point","give"].map(p=>W.actSl(H.I,p));
  search:for(const dz of[0,.5,1,1.5,-.5])for(const x of xs){const z=ST.lane+dz,a=yawTo(x,z);if(!W.free(x,z,.62,[]))continue;if(!PS.every(sl=>W.posedFree(x,z,a,sl)))continue;
   const p=W.path({x:-11,z:ST.lane},{x,z},[]);if(!p)continue;look={x,z};pth=p;break search}}
 if(!look){look={x:cl(fp.x-4.2,-8.5,6),z:ST.lane};pth=W.path({x:-11,z:ST.lane},look,[])||[look]}
 // (a short way in starts later: he comes into his own shot, not before it)
 {const l=pth.reduce((s,q,i)=>s+Math.hypot(q.x-(i?pth[i-1].x:-11),q.z-(i?pth[i-1].z:ST.lane)),0);t=walk(hc,Math.max(1.2,4.2-l/2.6),pth,2.6)}pose(hc,t,"stand");face(hc,t,Math.atan2(fp.x-look.x,fp.z-look.z),.35);
 F.shots.push({t0:2.6,t1:t,a:Object.assign(aim([-6.5,1.8,ST.lane],34,10,8.5,32),{fol:hc,off:"walk"}),b:Object.assign(aim([-6.5,1.8,ST.lane],24,10,8,32),{fol:hc,off:"walk"})});
 F.shots[F.shots.length-1].fol=hc;
 pose(hc,t+.35,"point");F.pop(t+.5,"💡",{a:"head",c:hc,dy:1.2},"#ffe14d");F.snd(t+.5,"pop");pose(hc,t+1.15,"stand");
 const twoP=grpPts(W,f).concat([[look.x-.5,0,look.z],[look.x+.5,H.I.h+.2,look.z]]),tf2=fitD(twoP,yaw0-10,14,32),sTwo=goodShot(W,[tf2.c[0],Math.min(tf2.c[1],2.1),tf2.c[2]],yaw0-10,14,Math.max(8,tf2.d*1.15),32,[]);
 F.shots.push({t0:t,t1:t+1.3,a:sTwo,b:sTwo,who:[H,f]});t+=1.3;
 /* 3) every action of the plan */
 let held=null,held2=null,prev=null,upL=null,more=false,where=null,lost=0,view=0;const nOp=ops.length,per=cl(34/nOp,4.6,8);
 let rIx=0;
 // the last act: how he gets out of it (leave), its picture (finS), and what his hands are on (finT). The end takes it from there
 let leave=null,finS=null,finT=null;
 const GC=new Map(),LISTS=["cues","gear","fx","shots","caps","pops","bubs","tags","meter","sfx","slow","dim","flash","shk","patches","ropes","cards","tints","tracks","late"],cast0=W.A.slice();
 // (with who is in the set, and where: helpers come and go, and move things)
 W.put=[];const placed=new Map();   // (what stands on the floor since he put it there)
 const snap=()=>({up:upL,hk:H.I.gk,pt:W.put.slice(),t,m,held,held2,prev,rIx,wob:F.wob,side:F.side,gen:W.gen,wa:W.A.map(A=>[A,A.x,A.z,A.y,A.yaw,A.sl,A.fp,A.sup,A.riders.slice()]),n:LISTS.map(k=>F[k].length),c:F.cues.map(c=>[c.P.slice(),c.Y.slice(),c.Q.slice(),c.S.slice(),c.on,c.off,c.offT,c.eng,c.engT,c.X?c.X.slice():null,c.hid?c.hid.slice():null,c.grow,c.shr,c.gone,c.roll,c.ride?c.ride.slice():null,c.held,c.hush,c.engs?c.engs.slice():null,c.tf?c.tf.slice():null,c.skin,c.cut,c.wk]),i:Object.values(IT).map(x=>x.keys.slice())});
 const back=s=>{({t,m,held,held2,prev,rIx}=s);upL=s.up;H.I.gk=s.hk;F.wob=s.wob;F.side=s.side;W.A.length=0;s.wa.forEach(q=>{const A=q[0];W.A.push(A);[,A.x,A.z,A.y,A.yaw,A.sl,A.fp,A.sup]=q;A.riders=q[8].slice()});W.gen=s.gen;LISTS.forEach((k,i)=>F[k].length=s.n[i]);
  F.cues.forEach((c,i)=>{const q=s.c[i];c.P=q[0].slice();c.Y=q[1].slice();c.Q=q[2].slice();c.S=q[3].slice();c.on=q[4];c.off=q[5];c.offT=q[6];c.eng=q[7];c.engT=q[8];c.X=q[9]?q[9].slice():null;c.hid=q[10]?q[10].slice():null;[,,,,,,,,,,,c.grow,c.shr,c.gone,c.roll]=q;c.ride=q[15]?q[15].slice():null;c.held=q[16];c.hush=q[17];c.engs=q[18]?q[18].slice():null;c.tf=q[19]?q[19].slice():null;c.skin=q[20];c.cut=q[21];c.wk=q[22]});W.put=s.pt.slice();W.A.forEach(A=>{if(A.lft){A.lft=0;A.I.g.position.y=A.y||0}});Object.values(IT).forEach((x,i)=>x.keys=s.i[i].slice())};
 // how often he touches anything from t0 to t1, with everybody as they really are then
 const touch=(t0,t1)=>{const CK=mkCheck(F,W);let n=0;for(let q=t0;q<=t1;q+=.07)if(CK.clash(hc,q,CK.at(hc,q),null,1,/^(walk|run)$/.test((stepAt(hc.Q,q)||{}).v)?.12:0))n++;return n};   // (a sleeve that brushes past somebody as he walks by is no collision)
 /* he lifts it for real, with whatever is on it: up it goes, his hands on it, and down again where it stood (if the plan is no good it
    slips out of his hands). false: it is too heavy, or something is in the way: it only shakes */
 const NOLIFT=typeof CH!=="undefined"&&CH.FIXED||/^$/,liftable=T=>!!T&&!T.per&&!T.ani&&T.fam!=="vehicle"&&!NOLIFT.test(T.k)&&!T.gear;
 const hoist=(T,ta,te,P,good)=>{if(!liftable(T))return false;const L=[T];for(let i=0;i<L.length;i++)L[i].riders.forEach(r=>{const c=F.cueOf(r);if(!(c&&c.off)&&!L.includes(r))L.push(r)});
  const cs=L.map(A=>F.cueOf(A));if(cs.some(c=>!c)||L.some(A=>A.per))return false;const B=W.box(T),vol=B.hx*B.hz*4*(B.y1-B.y0),ceil=W.env.indoor?9.2:99,tp=Math.max(...L.map(A=>W.box(A).y1)),bk=cs.map(c=>c.P.slice()),q0=hc.Q.slice();
  let y=0;const max=vol<2.5?.8:vol<8?.55:.35;for(let h=.1;h<=max+.001;h+=.05){if(tp+h>ceil||!L.every(A=>W.posedFree(A.x,A.z,A.yaw,A.sl,L,(A.y||0)+h)))break;y=h}
  const P2=P==="put"?"give":P==="give"?"reach":null;
  for(const [h,p2] of[[y,P2],[y,null],[y*.55,P2],[y*.55,null]]){if(h<.15)continue;cs.forEach((c,i)=>{c.P=bk[i].slice();holdP(c,ta+.35);const p=lastP(c),x=p.x,z=p.z,b=p.y||0;c.P.push({t:ta+.85,x,y:b+h,z,ez:1},{t:te-(good?.62:.5),x,y:b+h,z},{t:te-(good?.12:.28),x,y:b,z,ez:good?1:0})});
   hc.Q=q0.slice();if(p2){pose(hc,ta+.45,p2);pose(hc,te-.55,good?P:"oops")}else if(!good)pose(hc,te-.45,"oops");
   const CK=mkCheck(F,W);let bad=false;for(let q=ta;q<=te+.05&&!bad;q+=.07)bad=cs.concat(hc).some(c=>CK.clash(c,q,CK.at(c,q)));if(bad)continue;
   F.pop(ta+.5,"هيييلا هوب!",{a:"head",c:hc,dy:.9});F.snd(ta+.45,"pop");F.wob=(F.wob||[]).concat([{A:T,t0:ta+.9,t1:te-.65,k:"hold",s:.5}]);
   const tl=te-(good?.12:.28),w=[B.x,(T.y||0)+.06,B.z];F.addFx("puff1",tl,tl+1.2,{a:"world",p:w},{s:good?.5:.9,col:0xe8e0d0});F.snd(tl,good?"pop":"boom");F.shk.push([tl,good?.06:.22,.25]);if(!good)F.pop(tl,"طاااخ!",{a:"world",p:[B.x,tp+.8,B.z]},"#ff4b5c");return true}
  cs.forEach((c,i)=>{c.P=bk[i]});hc.Q=q0;return false};
 /* up it goes, for something to be slid under it, and down again on that */
 const raise=(T,dy,t0,t1)=>{const L=[T];for(let i=0;i<L.length;i++)L[i].riders.forEach(r=>{const c=F.cueOf(r);if(!(c&&c.off)&&!L.includes(r))L.push(r)});const cs=L.map(A=>F.cueOf(A));if(cs.some(c=>!c))return false;
  let hi=.24;if(!L.every(A=>A.per||W.posedFree(A.x,A.z,A.yaw,A.sl,L,(A.y||0)+dy+hi)))hi=.06;
  cs.forEach(c=>{holdP(c,t0);const p=lastP(c),x=p.x,z=p.z,y=p.y||0;c.P.push({t:t0+.3,x,y:y+dy+hi,z,ez:1},{t:t1-.2,x,y:y+dy+hi,z},{t:t1,x,y:y+dy,z})});L.forEach(A=>{A.y=(A.y||0)+dy;A.I.g.position.y=A.y;A.lft=1});W.gen=W.gmax=(W.gmax||W.gen||0)+1;return true};
 let got=null;   // what he went and brought (it stands there now): «جبت مكيف جديد وركّبته» is that one, not the old one
 // (nothing rests on balloons: what is thrown at them bounces off, what is put on them ends at their foot)
 const airy=T=>!!T&&!T.per&&!T.ani&&/^(balloon|airballoon|kite)$/.test(T.k);
 // a clear bit of floor for the food: near the animal, on the side he throws from
 const baitAt=(T,from)=>{const B=W.box(T),a0=Math.atan2(from.x-T.x,from.z-T.z);for(const d of[1.1,1.5,.8])for(const da of[.7,-.7,.35,-.35,1.2,-1.2,0]){const a=a0+da,e=W.ext(B,Math.sin(a),Math.cos(a))+d,x=T.x+Math.sin(a)*e,z=T.z+Math.cos(a)*e;if(z<3.2&&Math.abs(x)<8.6&&Math.hypot(x-from.x,z-from.z)>1.5&&W.free(x,z,.3,[]))return{x,z,a}}return null};
 // it runs to it and eats (as far as it can go without touching anybody); when it has its nose in it
 const eatIt=(T,b,t0)=>{const c=F.cueOf(T);if(!c||T.riders.length)return t0;const B=W.box(T),L=Math.max(B.hx,B.hz)*.8,p0=posAt(c,t0),D=Math.hypot(b.x-p0.x,b.z-p0.z)||1,yw=Math.atan2(b.x-p0.x,b.z-p0.z),S={P:c.P.slice(),Y:c.Y.slice(),Q:c.Q.slice()},CK=mkCheck(F,W);
  for(const u of[1,.7,.4,0]){const go=Math.max(0,D-L)*u,d=.25+go/2.6;c.P=S.P.slice();c.Y=S.Y.slice();c.Q=S.Q.slice();face(c,t0,angL(yawAt(c,t0)-FW(T),yw,1),.28);if(go>.05){holdP(c,t0+.26);c.P.push({t:t0+.26+d,x:p0.x+(b.x-p0.x)/D*go,z:p0.z+(b.z-p0.z)/D*go,y:0,ez:1});pose(c,t0+.2,"run")}pose(c,t0+.26+d,"eat");
   let bad=false;for(let q=t0;q<t0+d+.9&&!bad;q+=.08)bad=CK.clash(c,q,CK.at(c,q));if(!bad){F.pop(t0+.35+d,"نياااام!",{a:"top",c,dy:.6},"#ffe14d");F.snd(t0+.35+d,"pop");return t0+d+.8}}
  c.P=S.P;c.Y=S.Y;c.Q=S.Q;return t0+.4};
 // out of what it was in, up through the air, and down on a clear bit of floor
 const extract=(T,t0,at)=>{if(T.per||T.ani||T.riders.length||T.gear||/^(puddle|carpet|dune)$/.test(T.k))return false;const B=W.box(T),c=F.cueOf(T);if(!c||c.off||B.hx>1||B.hz>1||B.y1-B.y0>1.9)return false;
  const base=T.sup||f,r=Math.max(B.hx,B.hz)*.8;const G=[];for(const s of W.spots(base,{d:.15+r,n:24}).concat(W.spots(f,{d:.5+r,n:24}),W.spots(base,{d:1+r,n:24}))){const d=Math.hypot(s.x-at.x,s.z-at.z);if(d<1.15+r||s.z<W.box(base).z-.5||!W.free(s.x,s.z,r,[T]))continue;const q=d+Math.max(0,W.box(base).z-s.z)*2;G.push({x:s.x,z:s.z,q})}
  // (nobody is in its way, there or going there)
  const p0=posAt(c,t0),y=p0.y||0,P0=c.P.slice(),fly=g=>{c.P=P0.slice();holdP(c,t0);c.P.push({t:t0+.42,x:p0.x+(g.x-p0.x)*.35,z:p0.z+(g.z-p0.z)*.35,y:y+1,ez:1},{t:t0+.95,x:g.x,z:g.z,y:0,ez:1})},CK=mkCheck(F,W);
  const g=G.sort((a,b)=>a.q-b.q).slice(0,16).find(g=>{fly(g);for(let q=t0+.3;q<t0+1.8;q+=.06)if(CK.clash(c,q,CK.at(c,q)))return false;return true});if(!g){c.P=P0;return false}
  const S0=T.sup;if(S0){(c.engs=c.engs||[]).push([0,t0+.3,[S0]]);S0.riders=S0.riders.filter(q=>q!==T);T.sup=null;c.supT=1e-3}T.x=g.x;T.z=g.z;T.y=0;W.gen=W.gmax=Math.max(W.gmax||0,W.gen||0)+1;
  F.pop(t0+.2,"طلع!",{a:"top",c,dy:.6},"#3ddc84");F.snd(t0+.1,"pop");F.snd(t0+.95,"boom");F.addFx("puff1",t0+.95,t0+2,{a:"world",p:[g.x,.1,g.z]},{s:.4,col:0xe8e0d0});return true};
 // whoever was panicking stops to see what he is doing: it is him we watch, not them
 let watched=0;const watch=(q,x,z)=>{if(watched++)return;ppl.forEach((A,i)=>{if(A.sup||!/^(panic|shocked|sweat|cry|angry|point|film)$/.test(A.st0))return;const c=F.cueOf(A);if(!c)return;const l0=c.Q.slice();gaze(c,q+i*.13,Math.atan2(x-A.x,z-A.z),.35,"stand");pose(c,q+i*.13,A.st0==="film"?"film":"stand");if(c.Q.length===l0.length)c.Q=l0})};
 const lastOf=oi=>!ops.some((o,i)=>i>oi&&!o.skip);
 const step=(op,oi,vr)=>{more=false;where=null;lost=0;view=0;leave=null;finS=null;finT=null;const fin=lastOf(oi);const V0=VB[op.k]||VB.use,it=op.it,good=it?fits0(it.id):win;let V=op.k==="kick"&&it?VB.kickit:it&&!V0.h?Object.assign({},V0,{h:"R"}):V0,T=op.own&&got&&/^(touch|near|on)$/.test(V.m)?got:op.tgt&&op.tgt.c?W.A.find(A=>A.help===op.tgt.c)||f:op.tgt||f;
  if(op.k==="shade"&&!op.tgt)T=ppl.find(A=>!A.sup&&/^(shiver|sweat|cry|panic|stand|hot|phone)$/.test(A.st0))||T;
  if(op.k==="lift"&&liftable(T))V=Object.assign({},V,{p:W.box(T).y1>1.9?"give":"put"});// (his hands on it, not over his head)
  // (what is said, or done to somebody, is said to somebody: whoever is most in need of it, if he named nobody)
  if(!op.tgt&&!T.per&&!T.ani&&/^(say|sorry|expel|tickle|calm|sell)$/.test(op.k)){const L=op.k==="expel"?W.A.filter(A=>A.ani):[];T=L[0]||ppl.find(A=>!A.sup&&/^(cry|panic|angry|shocked|sweat|point|film|laugh)$/.test(A.st0))||ppl.find(A=>!A.sup&&!/^(faint|sleep)$/.test(A.st0))||T}
  if(V.m==="give"&&!T.per&&!((op.k==="hug"||/^(give|feed)$/.test(op.k)&&T.ani)&&op.tgt===T)){T=ppl.find(A=>/^(cry|panic|shiver|sweat|stuck|angry|shocked)$/.test(A.st0))||ppl[0]||T}
  // (to something small he gets down: nobody tickles a cat in the air above it)
  if(T!==H&&/^(touch|give)$/.test(V.m)&&/^(tickle|smell|press|think|give|wipe|sew|bite|hug)$/.test(V.p)&&!T.sup&&(W.box(T).y1<1.75&&(T.y||0)<.5||T.per&&/^(faint|sleep)$/.test(T.st0)))V=Object.assign({},V,{p:V.p+"_k"});
  // (this very item, the way it is really used)
  if(typeof CT!=="undefined"&&!op.rel)V=CT.verb(V,op,T);
  // the item itself is what he gets on, or what carries him (only when he does not name something of the scene to get on)
  const D=it&&op.rel&&opt.dims?opt.dims(it):null;if(op.rel==="self")V=Object.assign({},VB.put,{x:"wear"});
  let pl=null,onIt=null;if(D&&/^(under|beside|front|behind|between|floor)$/.test(op.rel)||D&&op.rel==="in"&&T&&W.FLAT.test(T.k)){const q0=posAt(hc,t);if(op.rel==="in"){const B=W.box(T);const c=placeItem(W,hero.A.I,T,Object.assign({},op,{rel:"front"}),D,{x:q0.x,z:q0.z},vr,"put");if(c)pl=Object.assign(c,{in:[B.x,B.y1,B.z]})}else pl=placeItem(W,hero.A.I,T,op,D,{x:q0.x,z:q0.z},vr,"put");if(pl)V={m:"place",p:"put",h:"R",u:1.5,f:"p",x:"place",d:.5}}
  else if(it&&/^(on|in)$/.test(op.rel||"")&&!/^(throw|shoot|kick)$/.test(op.k))V=Object.assign({},VB.put,{x:op.rel==="in"?"into":"top",h:"R",p:T&&!T.per&&W.box(T).y1>2.5?"give":"put"});
  const T0=T,at0=posAt(hc,t),fr0={x:at0.x,z:at0.z},mk=(b)=>{const k=oi+"|"+b;if(!GC.has(k)){let g=null;try{g=opt.gear?opt.gear(it,b):null;if(g)g.itid=it.id}catch(e){}GC.set(k,g)}return GC.get(k)};let G=null,gp=null,fl=null;
  if(V.m==="on"&&(it||op.k==="fly")){const sit=op.k==="sit",fy=/^(rise|fly|ride)$/.test(op.k),named=op.tgt&&(W.CLIMB.test(op.tgt.k)||W.SEAT.test(op.tgt.k));
   if(!named&&it&&op.k!=="fly"&&(G=mk(false))){gp=placeGear(W,G,hero.A.I,T,f,fr0,op.k,vr);if(!gp)G=null;else more=true}
   if(!G&&fy){const fly=!it||FLOATS.test(it.label||""),fp0=!it?"fly":fly?"float":op.it2?"steer":"surf";G=fly?null:mk(true);fl=placeFlight(W,hero.A.I,T,f,fr0,fp0,G,vr);if(!fl)G=null;else{fl.p=fp0;more=true}}}
  if(V.m==="on"&&!G&&!fl&&!(W.CLIMB.test(T.k)||W.SEAT.test(T.k))){const C=W.A.filter(A=>(op.k==="sit"?W.SEAT.test(A.k)||W.CLIMB.test(A.k):W.CLIMB.test(A.k))&&!A.riders.length&&W.box(A).y1<2.6).sort((a,b)=>Math.hypot(a.x-fp.x,a.z-fp.z)-Math.hypot(b.x-fp.x,b.z-fp.z))[0];T=C||null}
  // (it hangs out of his reach: up a ladder to it. He is up there already? then he stays there)
  let hi=null;if(!pl&&!gp&&!fl&&HIGH(W,T)&&(V.m==="touch"&&op.k!=="kick"||/^(pour|fill)$/.test(op.k))){const PS=[...new Set([V.p,"give","reach"])];
   if(upL&&upL.T===T){const y=upL.hi.on.y,q=PS.concat("tie","press","point").find(q=>W.posedFree(upL.hi.on.x,upL.hi.on.z,upL.hi.on.yaw,W.actSl(hero.A.I,q),[upL.G],y))||"stand";hi=Object.assign({},upL.hi,{P:q,old:upL})}
   if(!hi&&opt.gear){const lg=op.lad||LADDER,k="lad|"+lg.id;if(!GC.has(k)){let g=null;try{g=opt.gear(lg,false);if(!g||g.top>2.6)g=opt.gear(LADDER,false);if(g)g.itid=lg.id}catch(e){}GC.set(k,g)}const g=GC.get(k);
    if(g&&!F.gear.includes(g)){hi=placeLad(W,g,hero.A.I,T,g.gk==="ladder"?[[PS[0],.4]].concat(PS.map(p=>[p,.9])):[["reach",.6],["lift",.6],["cheer",.6]],V.m==="near"?.3:it&&V.h?.2:.04,fr0,vr);if(hi){hi.G=g;more=true}}}}
  // (what comes next is down on the ground: down he comes)
  if(upL&&!hi){const u=upL,b=u.hi.b,q=posAt(hc,t);face(hc,t,Math.atan2(b.x-q.x,b.z-q.z),.3);pose(hc,t,"hop");t=hop(hc,t,.85,b.x,b.z,0,.4);pose(hc,t,"stand");u.c.on[1]=t+.2;u.c.eng[1]=t+.24;F.addFx("puff1",t+.05,t+1.6,{a:"world",p:[u.hi.x,.3,u.hi.z]},{s:.8,col:0xffffff});F.snd(t+.05,"pop");fr0.x=b.x;fr0.z=b.z;t+=.1}upL=null;
  const t0=t;F.caps.push({t0,t1:0,txt:op.cap||"",ic:it?it.id:null});
  /* take the item out (or keep the one in hand) */
  if(held2&&(!op.it2||held2!==op.it2.id)){ik(held2,t,{m:"poof"});held2=null}
  if(it&&V.h){if(held&&held!==it.id){ik(held,t,{m:"poof"});F.addFx("puff1",t,t+.8,{a:"hand",c:hc},{col:0xffffff,s:.5,d:.8})}
   if(held!==it.id){ik(it.id,t,{m:"pop",h:V.h});if(it.mv&&W.A.includes(it.mv)){const c=F.cueOf(it.mv);if(!c.hid)c.hid=[[t,1e9]]}F.addFx("sparkle",t,t+1.2,{a:"hand",c:hc},{s:.7});F.snd(t,"pop");F.tags.push({t0:t,t1:t+1.6,id:it.id,txt:it.label});
    if(op.it2&&IT[op.it2.id]){ik(op.it2.id,t+.4,{m:"pop",h:"L"});F.addFx("sparkle",t+.4,t+1.6,{a:"handL",c:hc},{s:.7});F.snd(t+.4,"pop");F.tags.push({t0:t+.4,t1:t+2,id:op.it2.id,txt:op.it2.label,L:1});held2=op.it2.id}
    const tu=op.it2?1.5:1.05,g0=posAt(hc,t),gh=H.I.h*H.I.g.scale.x,y0=yawAt(hc,t);
    // he turns to us to show it (an item held up with his back to us shows nothing), where his arms are free to, and back after
    const gb=g0.y||0,GSl=W.actSl(H.I,"give");let gy=y0;for(const a of[0,.35,-.35,.7,-.7,1.05,-1.05])if(W.posedFree(g0.x,g0.z,a,GSl,[],gb)){gy=a;break}
    // (arms down first, then round: a turn holding out a hammer sweeps it through whoever is beside him; no clear way round = no turn)
  let turn=Math.abs(angL(y0,gy,1)-y0)>.2;if(turn){const SS=W.poseSl(H.I,"stand"),g1=angL(y0,gy,1);for(let k=1;k<=8&&turn;k++)turn=W.posedFree(g0.x,g0.z,y0+(g1-y0)*k/8,SS,[],gb);if(!turn)gy=y0}
  if(turn){pose(hc,t,"stand");face(hc,t+.14,gy,.28);t+=.14}pose(hc,t+(turn?.22:0),"give");
    // what he takes out, shown on him: his whole upper half, head and all (people here are 3.5 m tall)
    const gyD=yawAt(hc,t+.3)*180/PI;
    F.shots.push({t0:t,t1:t+tu+(turn?.35:0),who:[H],a:goodShot(W,[g0.x,gb+gh*.6,g0.z],gyD+16,6,6.7,30,[H]),b:goodShot(W,[g0.x,gb+gh*.6,g0.z],gyD+10,5,5.9,30,[H])});
    t+=tu;pose(hc,t,"stand");if(turn)t+=.32}  // (arms down before he moves on; whatever comes next turns him to it)
   held=it.id}
  else if(held&&!V.h&&it){ik(held,t,{m:"poof"});held=null}
  /* where to stand: a free spot next to the target the hero can walk to, then (for hands-on verbs) the step in until his hands
     meet its real surface: close enough to touch, never into it */
  const at=posAt(hc,t),from={x:at.x,z:at.z};let sp=null,act=null,onTop=null,P=V.p;
  const HI=hero.A.I,selfYaw=(x,z)=>{if(hi)return hi.old?hi.on.yaw:hi.s.yaw;if(pl)return pl.s.yaw;if(gp)return gp.s.yaw;if(fl)return fl.a;const tf=T?Math.atan2(T.x-x,T.z-z):0;return V.m==="self"&&!/^(scare|distract)$/.test(op.k)?tf*.35:tf};
  let onSpot=null;
  if(hi){const q=hi.old?hi.on:hi.s;sp={x:q.x,z:q.z,yaw:q.yaw};act={x:q.x,z:q.z,yaw:q.yaw};P=hi.P;more=!hi.old}
  else if(pl){sp={x:pl.s.x,z:pl.s.z,yaw:pl.s.yaw};act={x:sp.x,z:sp.z,yaw:sp.yaw};more=true}
  else if(gp){sp={x:gp.s.x,z:gp.s.z,yaw:gp.s.yaw};act={x:sp.x,z:sp.z,yaw:gp.s.yaw}}
  else if(fl){sp={x:fl.x,z:fl.z,yaw:fl.a};act={x:fl.x,z:fl.z,yaw:fl.a}}
  else if(T&&V.m==="on"){const sit=op.k==="sit",pz=sit?"sit":V.p==="climb"?"cheer":V.p;const sa=sit&&W.SEAT.test(T.k)&&Math.abs(angL(0,T.yaw,1))<1.3?angL(0,T.yaw,1):0;if(sit)HI.R.seat=Math.max(0,W.topAt(T,T.x,T.z)-.38);onSpot=W.standOn(T,W.poseSl(HI,pz),sa,[],sit);if(onSpot)onSpot.a=sa;if(onSpot){onSpot.p=pz;sp=W.spot(T,{d:.1,from})}else{T=null}}
  else if(T&&!onSpot&&!gp&&!fl&&!pl){// every place around the target, every pose from the verb's own down to a plain one: the first that fits without touching anything
   const d0=V.m==="proj"?V.d:V.m==="touch"||V.m==="give"?.5:Math.max(.5,V.d-.3),hunt=()=>{const all=W.spots(T,{d:d0,from}).concat(V.m==="proj"?W.spots(T,{d:Math.max(1.4,V.d-.8),from}):[]).sort((a,b)=>/* (still at the same thing: he stays about where he is) */oi&&V.m!=="proj"&&(ops[oi-1].tgt||f)===T?(Math.hypot(a.x-from.x,a.z-from.z)>1.9)-(Math.hypot(b.x-from.x,b.z-from.z)>1.9):0),back=V.m==="self"?all.filter(c=>c.z<T.z-.6):[],cands=back.length?all.filter(c=>!back.includes(c)):all,
   // (what it stands on, and what stands there with it, is not in the way of what flies at it; nor is anything low: it goes over that)
   thru=[T].concat(T.riders,T.sup||[],T.sup?T.sup.riders:[],V.m==="proj"&&!V.roll?W.A.filter(A=>!A.per&&!A.ani&&W.box(A).y1<1.1):[]);
   const tries=V.m==="proj"?[["windup",V.p],["windup","put"]]:V.m==="touch"||V.m==="give"||V.m==="near"?[[V.p],["give"],["put"]]:[[V.p],["give"],["stand"]];
   const gap=V.m==="near"?V.d:V.m==="give"?.14:(it&&V.h?.26:.04);const no=(x,z)=>tried(vr,x,z,1);
   // (hands on it means on it: a place where somebody stops him an arm's length short of it is only for when there is no other)
   const PASS=V.m==="touch"||V.m==="give"?[[tries[0],.4],[tries[0],.8]].concat(tries.slice(1).map(p=>[p,.4]),tries.map(p=>[p,9])):V.m==="near"?[[tries[0],1]].concat(tries.map(p=>[p,9])):tries.map(p=>[p,9]);
   const look=cands=>{for(const [ps,sh] of PASS)for(const c of cands){
    if(V.m==="proj"){if(!W.clear(c.x,c.z,T.x,T.z,.2,thru))continue;const a=Math.atan2(T.x-c.x,T.z-c.z);if(ps.every(q=>W.posedFree(c.x,c.z,a,W.actSl(HI,q)))){if(no(c.x,c.z))continue;
      sp=c;act={x:c.x,z:c.z};P=ps[1];more=true;return}}
    else if(V.m==="touch"||V.m==="give"||V.m==="near"){const r=W.approach(T,c,W.actSl(HI,ps[0]),gap,[]);if(r&&r.short<=sh&&W.posedFree(r.x,r.z,r.yaw,W.poseSl(HI,"stand"))){if(no(c.x,c.z))continue;sp=c;act=r;P=ps[0];more=true;return}}
    else{const a=selfYaw(c.x,c.z);if(W.posedFree(c.x,c.z,a,W.actSl(HI,ps[0]))){if(no(c.x,c.z))continue;sp=c;act={x:c.x,z:c.z};P=ps[0];more=true;return}}}};look(cands);
   // nowhere round it: anywhere in the set with room for it and a clear line to it, the nearest to the right distance (and to him) first
   if(!sp&&!/^(touch|give)$/.test(V.m)){const ps=tries[0],G=[];for(let x=-8.6;x<8.7;x+=.55)for(let z=ST.z0+.5;z<ST.lane+1;z+=.55){const d=Math.hypot(T.x-x,T.z-z)-.5;if(d<Math.max(1,gap)||d>gap+3.4)continue;G.push({x,z,s:Math.abs(d-gap)+Math.hypot(x-from.x,z-from.z)*.3+(z<T.z-.4?2:0)})}
    G.sort((a,b)=>a.s-b.s);for(const c of G){if(no(c.x,c.z)||!W.free(c.x,c.z,.5,[])||V.m!=="self"&&!W.clear(c.x,c.z,T.x,T.z,.2,thru))continue;const a=V.m==="proj"||V.m==="near"?Math.atan2(T.x-c.x,T.z-c.z):selfYaw(c.x,c.z);
     if(!ps.every(q=>W.posedFree(c.x,c.z,a,W.actSl(HI,q)))||!W.path(from,c,[]))continue;sp=c;act={x:c.x,z:c.z};P=ps[ps.length-1];more=true;break}}
   if(!sp&&back.length)look(back);return all};
   let cands=hunt();
   // (out of reach in the middle of what it stands on: it is that he goes at)
   if(!sp&&T.sup&&!T.per&&!T.ani){const T1=T;T=T.sup;const c2=hunt();if(sp)cands=c2;else T=T1}
   if(!sp){lost=1;sp=cands.find(c=>W.free(c.x,c.z,.5,[]))||cands[0]||W.spot(T,{d:d0,from});P="stand"}}
  if(!sp&&!T){// no target (a body move on its own): a free place in front of the problem
   const cands=W.spots(f,{d:1.4,from});sp=cands.find(c=>W.posedFree(c.x,c.z,0,W.actSl(HI,V.p)))||cands[0]||{x:cl(fp.x-2.6,-8.5,8),z:ST.lane-.2,yaw:0}}
  if(!act)act={x:sp.x,z:sp.z};
  where=hi?{x:hi.x,z:hi.z,sd:hi.sd}:gp?{x:gp.x,z:gp.z,sd:gp.sd}:fl?{x:fl.x,z:fl.z,sd:fl.over?1:0}:{x:sp.x,z:sp.z,sd:1};
  if(!oi||!watched)watch(t,act.x,act.z);
  // walk there (around everything); far = a jog
  const tW=t;let tSh=t;const pp=hi&&hi.old?[]:W.path(from,sp,[])||[sp],len=pp.reduce((s,q,i)=>s+(i?Math.hypot(q.x-pp[i-1].x,q.z-pp[i-1].z):0),0),run=V.m==="run"||len>4.6;
  if(len>.15){const tw=t;t=walk(hc,t,pp,run?4.6:2.6,run?"run":"walk",1.6);pose(hc,t,"stand");t+=.18;const wy=(Math.sign(sp.x-from.x)||1)*30,wx=Math.abs(sp.x-from.x),wz=sp.z-from.z;if(t-tw>2.4&&wz>-.7*wx)F.shots.push({t0:tw,t1:t,a:Object.assign(goodShot(W,[from.x,1.8,from.z],wy,10,8.5,32,[]),{fol:hc}),b:Object.assign(goodShot(W,[sp.x,1.8,sp.z],wy*.8,10,8,32,[]),{fol:hc})}),tSh=t}
  // the step in (or back) to where the hands reach: a short one shuffled, facing the work; a longer one walked, then he turns to it
  const stepD=Math.hypot(act.x-sp.x,act.z-sp.z);
  if(stepD>.6){t=walk(hc,t,[{x:act.x,z:act.z}],2.2,"walk");pose(hc,t,"stand");face(hc,t,selfYaw(act.x,act.z),.3);t+=.3}
  else{face(hc,t,selfYaw(act.x,act.z),.3);t+=.3;if(stepD>.04){holdP(hc,t);const dt=cl(stepD/1.3,.25,.8);hc.P.push({t:t+dt,x:act.x,z:act.z,y:0,ez:1});t+=dt}}
  // up the ladder: he sets it down, steps back as it grows, goes up its rungs and turns to the thing
  let hiS=0;if(hi){const o=hi.on,g=hi.G||hi.old.G;let c=hi.old&&hi.old.c;
   if(!c){pose(hc,t,"put");F.snd(t+.2,"pop");pose(hc,t+.42,"stand");holdP(hc,t+.5);hc.P.push({t:t+.8,x:hi.b.x,z:hi.b.z,y:0,ez:1});const g0=t+.84;c=cue(g,hi.x,hi.z,hi.yaw,null,0);c.on=[g0,1e9];F.gear.push(g);F.cues.push(c);if(IT[g.itid]){ik(g.itid,g0,{m:"poof"});if(held===g.itid)held=null}
    F.addFx("puff1",g0,g0+1.6,{a:"world",p:[hi.x,.2,hi.z]},{s:.8,col:0xe8e0d0});F.addFx("sparkle",g0,g0+1.2,{a:"world",p:[hi.x,g.top*.6,hi.z]},{s:.9});F.snd(g0,"boom");
    let t1=g0+.42;const hd=W.ext(W.box(g),1,0),D=y=>hd*Math.max(0,1-y/o.y)*.92+.6,ym=o.y-.55,n=4;c.eng=[t1-.05,1e9];face(hc,t1-.2,hi.lad?-hi.sd*PI/2:Math.atan2(o.x-hi.b.x,o.z-hi.b.z),.2);if(hi.lad)pose(hc,t1,"climb");holdP(hc,t1);
    if(hi.lad)for(let k=1;k<=n;k++){const y=ym*k/n;hc.P.push({t:t1+k*.3,x:hi.x+hi.sd*D(y),z:hi.z+(hi.b.z-hi.z)*(1-k/n),y,ez:1});F.snd(t1+k*.3,"pop")}if(hi.lad)t1+=n*.3;
    pose(hc,t1,"hop");t=hop(hc,t1,hi.lad?.45:.65,o.x,o.z,o.y,hi.lad?.35:.5+o.y*.4);face(hc,t1+.1,o.yaw,.4);pose(hc,t,"stand");t+=.16;hiS=t}
   else c.eng=[c.eng[0],1e9];
   sp={x:o.x,z:o.z,yaw:o.yaw};act={x:o.x,z:o.z,yaw:o.yaw};onTop={y:o.y,x:o.x,z:o.z,sp:hi.b,h:.35,c,hi:1,G:g}}
  const upH=hi?hi.on.y:0;
  /* the act itself */
  const TB=T?W.box(T):null,cx=TB?TB.x:act.x,cz=TB?TB.z:act.z;
  // the point of the target's real surface that faces the hero, at the height of his hands (where tape, hands and hits land)
  let cp=[cx,1,cz];if(T){const psl=W.poseSl(hero.A.I,P);let hyy=1.6,zb=-1e9;psl.forEach(q=>{if(q&&q.y0>.9&&q.z1>zb){zb=q.z1;hyy=(q.y0+q.y1)/2}});hyy+=upH;
   const tb=W.box(T),ty=cl(hyy,tb.y0+.12,Math.max(tb.y0+.15,tb.y1-.08)),h=W.surf(T,act.x,ty,act.z);
   if(h)cp=h.p;else{const dx=act.x-cx,dz=act.z-cz,dl=Math.hypot(dx,dz)||1,e=W.ext(tb,dx/dl,dz/dl);cp=[cx+dx/dl*Math.min(e,dl-.3),ty,cz+dz/dl*Math.min(e,dl-.3)]}}
  if(pl)cp=[pl.p[0],pl.p[1]+(pl.q.y1-pl.q.y0)*.6,pl.p[2]];
  const top=T?W.topAt(T,cx,cz):1,ta=t,u=V.u*(nOp>4?.85:1);let te=ta+u;
  const tgtFx=(k,d,o,p)=>F.addFx(k,ta+(p||0),ta+(p||0)+d,{a:"world",p:cp},o);
  if(V.m==="proj"){// windup → release → the item flies → impact
   pose(hc,ta,"windup");const tr=ta+.55;pose(hc,tr,P);F.snd(tr,"pop");const tl=tr+(V.flat?.38:.62);
   // (food for an animal is not thrown AT it: it lands in front of it, and it goes for it. What is thrown onto something stays there)
   const bait=it&&T&&T.ani&&!T.sup&&(good||win)?baitAt(T,act):null,rs=it&&T&&!T.per&&!T.ani&&/^(on|in)$/.test(op.rel||"")&&!airy(T)?W.restOn(T,null,4.3):null;
   if(bait){cp=[bait.x,.12,bait.z];ik(it.id,tr,{m:"fly",to:cp,t1:tl,h:1.5});ik(it.id,tl,{m:"drop",from:cp,to:[bait.x,0,bait.z],t1:tl+.25});held=null}
   else if(rs){cp=[rs.x,rs.y+.1,rs.z];ik(it.id,tr,{m:"fly",to:cp,t1:tl,h:1.6});ik(it.id,tl,{m:"at",p:[rs.x,rs.y,rs.z],n:[act.x-cx,0,act.z-cz],on:true,T,rs:true,up:1,d:.12,h:.1});held=null}
   else if(oc==="backfire"&&fin&&it){// straight back at him
    const hh=H.I.h*H.I.g.scale.x*.86;ik(it.id,tr,{m:"fly",to:cp.slice(),t1:tl,h:1.2});ik(it.id,tl,{m:"fly",to:[act.x,hh,act.z],t1:tl+.5,h:1.3});ik(it.id,tl+.5,{m:"drop",from:[act.x,hh,act.z],to:[act.x+.8,0,act.z+.5],t1:tl+.95});F.snd(tl+.5,"boom");held=null}
   else if(it){ik(it.id,tr,{m:"fly",to:[cp[0],V.roll?.15:cp[1],cp[2]],t1:tl,h:V.flat?.25:V.roll?.05:1.6});const land=W.spot(T,{d:.05});ik(it.id,tl,{m:"drop",from:[cp[0],V.roll?.15:cp[1],cp[2]],to:[land.x,0,land.z],t1:tl+.45});held=null}
   if(bait){tgtFx("puff1",1.2,{s:.4,col:0xe8e0d0},tl-ta);const g=eatIt(T,bait,tl+.1);F.pop(tl+.15,"تعال، تعال!",{a:"head",c:hc,dy:.9},"#ffe14d");te=Math.max(tl+.6,g);pose(hc,tr+.45,"stand")}
   else{tgtFx("burst",.7,{s:.9,col:good?0xffe14d:0xff8a1e},tl-ta);tgtFx("debris",1.4,{s:.6},tl-ta);F.pop(tl,(LEX.byK[op.k]&&LEX.byK[op.k].w[0])||"طاخ!",{a:"world",p:cp});F.snd(tl,"boom");F.shk.push([tl,.25,.4]);te=tl+(oc==="backfire"&&fin&&it&&!rs?.5:.6);if(!fin)pose(hc,te-.1,good?"cheer":"oops")}}
  else if(pl){// down to the floor with it, and into the very place he said; what it goes under is lifted, and set down on it
   pose(hc,ta,"put");const up=pl.up||0,tl=ta+(up>.015?.62:.5),dr=pl.in?.35:.42;if(up>.015&&raise(T,up,ta+.22,ta+1.22)){F.pop(ta+.4,"هوب!",{a:"head",c:hc,dy:.9});F.snd(ta+.3,"pop");F.snd(ta+1.22,"boom");F.shk.push([ta+1.22,.12,.25]);F.addFx("dust",ta+1.2,ta+2,{a:"world",p:[pl.p[0],.1,pl.p[2]]},{col:W.ctx.dust||W.ctx.sand||0xd8d0c0,s:.6});te=Math.max(te,ta+1.45)}
   if(pl.in){ik(it.id,tl,{m:"at",p:pl.in,a:pl.a,d:dr,h:.5,sink:.9});F.addFx("splash1",tl+dr,tl+dr+1.2,{a:"world",p:pl.in},{s:.6});F.pop(tl+dr+.1,"بلللب!",{a:"world",p:[pl.in[0],pl.in[1]+.6,pl.in[2]]},"#7ff0ff");te=Math.max(te,tl+1)}
   else{ik(it.id,tl,{m:"at",p:[pl.p[0],pl.p[1]+(pl.y0||0),pl.p[2]],a:pl.a,d:dr,h:up>.015||op.rel==="under"?.04:.12,s:pl.sc,rel:op.rel,T,y0:pl.y0||0,tilt:pl.tilt?[0,pl.tilt]:null});if(pl.q.y1-pl.q.y0>.16&&!(T&&op.rel==="under"&&up>.015)){W.put=W.put.concat([Object.assign({k:0},pl.q)]);W.gen=W.gmax=(W.gmax||W.gen||0)+1}F.placed=(F.placed||[]).concat([{id:it.id,rel:op.rel,p:pl.p,q:pl.q,t:tl+dr,T,up}])}
   F.snd(tl+dr,"pop");F.addFx("sparkle",tl+dr,tl+dr+1.2,{a:"world",p:cp},{s:.7});held=null;pose(hc,te-.12,"stand")}
  else if(gp){// he sets it down (it lies there small, straight out of the bag), straightens up, and it grows into the real thing; he gets on it, does his thing up there, and gets off it below
   pose(hc,ta,"put");ik(it.id,ta+.34,{m:"set",p:[gp.x,0,gp.z+.1]});F.snd(ta+.5,"pop");held=null;pose(hc,ta+.62,"stand");holdP(hc,ta+.8);hc.P.push({t:ta+1.12,x:gp.b.x,z:gp.b.z,y:0,ez:1});const g0=ta+.98,c=cue(G,gp.x,gp.z,gp.yaw,null,0);c.on=[g0,1e9];F.gear.push(G);F.cues.push(c);ik(it.id,g0+.04,{m:"poof"});
   F.addFx("puff1",g0,g0+1.6,{a:"world",p:[gp.x,.2,gp.z]},{s:.8,col:0xe8e0d0});F.addFx("sparkle",g0,g0+1.2,{a:"world",p:[gp.x,G.top*.6,gp.z]},{s:.9});F.snd(g0,"boom");F.shk.push([g0+.12,.1,.25]);
   const o=gp.on,yy=Math.max(0,o.y-gp.dy);let t1=g0+.5,hh=.5,sq=gp.b;
   if(gp.lad){// up the rungs, facing them (leaning in as it narrows), then a step onto the top, round to us
    const hd=W.ext(W.box(G),1,0),D=y=>hd*Math.max(0,1-y/o.y)*.92+.6,ym=o.y-.55,n=4;c.eng=[t1-.05,1e9];pose(hc,t1,"climb");holdP(hc,t1);
    for(let k=1;k<=n;k++){const y=ym*k/n;hc.P.push({t:t1+k*.36,x:gp.x+gp.sd*D(y),z:gp.z+(gp.b.z-gp.z)*(1-k/n),y,ez:1});F.snd(t1+k*.36,"pop")}t1+=n*.36;
    pose(hc,t1,"hop");te=hop(hc,t1,.5,o.x,o.z,yy,.35);face(hc,t1+.1,0,.4);pose(hc,te,gp.pz,1)}
   else if(gp.q){// round to its front, back to it, and down onto it
    // (the thing stands there now: his way round it is found with it in the set)
    const g1=W.gen||0;W.A.push(G);W.gen=W.gmax=(W.gmax||g1)+1;t1=walk(hc,t1,(W.path({x:gp.b.x,z:gp.b.z},gp.q,[])||[gp.via,gp.q]).slice(),2.2,"walk");W.A.pop();W.gen=g1;pose(hc,t1,"stand");face(hc,t1,0,.36);t1+=.38;holdP(hc,t1);c.eng=[t1-.02,1e9];
    // (a low cushion is behind him on the floor: he drops back onto it with a little jump, plop)
    hop(hc,t1,.45,o.x,o.z,yy,yy<.4?.42:.2);pose(hc,t1+.08,gp.pz,1);te=t1+.45;sq=gp.q}
   else{const CK=mkCheck(F,W),bk={P:hc.P.slice(),Q:hc.Q.slice(),Y:hc.Y.slice()};
    for(const h of[.5+o.y*.4,.8+o.y*.5,1.2+o.y*.6,1.7+o.y*.7]){hc.P=bk.P.slice();hc.Q=bk.Q.slice();hc.Y=bk.Y.slice();c.eng=null;
     pose(hc,t1,"hop");te=hop(hc,t1,.6+h*.12,o.x,o.z,yy,h);pose(hc,te,"stand");face(hc,te+.05,0,.34);pose(hc,te+.36,gp.pz,1);   // (up, looking where he jumps; then round to us)
     let bad=false;for(let tt=t1+.04;tt<te-.07&&!bad;tt+=.04)bad=CK.clash(hc,tt,CK.at(hc,tt),G);hh=h;if(!bad)break}
    c.eng=[t1-.05,1e9];te+=.36}
   F.snd(te,"pop");F.addFx("puff1",te,te+1.6,{a:"world",p:[o.x,o.y,o.z]},{s:.6,col:0xe8e0d0});F.pop(te+.1,(LEX.byK[op.then||op.k]&&LEX.byK[op.then||op.k].w[0])||"هوب!",{a:"head",c:hc,dy:.8});if(op.then)pose(hc,te+.25,"give",1);te+=u*.9;onTop={y:o.y,x:o.x,z:o.z,sp:sq,h:hh,c,sit:!!gp.q}}
  else if(fl){// it carries him: a hop, it is under his feet (or over his head) before he comes down, and up he goes: over the problem and back if the sky is clear
   const dy=fl.dy,B=G&&G.board?cue(G,fl.x,fl.z,fl.a,null,0):null,iid=it?it.id:null,wd=LEX.byK[op.k]&&LEX.byK[op.k].w,w0=wd&&wd[0]||"فوووق!";pose(hc,ta,"hop");holdP(hc,ta);let t1;
   if(B){hc.P.push({t:ta+.27,x:fl.x,z:fl.z,y:.62,eo:1});hc.P.push({t:ta+.52,x:fl.x,z:fl.z,y:dy});ik(iid,ta+.2,{m:"poof"});held=null;B.on=[ta+.2,1e9];F.gear.push(G);F.cues.push(B);
    F.addFx("sparkle",ta+.2,ta+1.4,{a:"feet",c:hc},{s:.9});F.snd(ta+.2,"pop");t1=ta+.62}
   else{if(iid)ik(iid,ta+.1,{m:"lift",h:"R",s:2});F.snd(ta+.1,iid?"pop":"whoosh");t1=ta+.45}
   pose(hc,ta+(B?.5:.2),fl.p,1);if(op.it2&&IT[op.it2.id]&&fl.p==="steer")ik(op.it2.id,ta+.5,{m:"hand",c:hc,h:"B"});
   const K=[],go=(d,x,z,y)=>{t1+=d;K.push({t:t1,x,z,y,ez:1})},t00=t1;holdP(hc,t1);
   go(1.05,fl.x,fl.z,fl.Y);const tU=t1;if(fl.over){face(hc,tU-.3,fl.over.a1,.36);go(.95,fl.over.x,fl.over.z,fl.Y+.12);face(hc,t1+.05,fl.over.a1+PI,.62);go(.75,fl.over.x,fl.over.z,fl.Y);go(.95,fl.x,fl.z,fl.Y);face(hc,t1,fl.a,.4)}else if(fl.sway){go(.8,fl.x+fl.sway,fl.z,fl.Y+.15);go(.8,fl.x,fl.z,fl.Y)}else{go(.6,fl.x,fl.z,fl.Y+.12);go(.6,fl.x,fl.z,fl.Y)}go(.9,fl.x,fl.z,dy);
   K.forEach(k=>hc.P.push(k));if(B){holdP(B,t00);K.forEach(k=>B.P.push(Object.assign({},k,{y:Math.max(0,k.y-dy)})))}
   if(B)F.addFx("jet",t00,t1-.1,{a:"feet",c:hc,dy:-dy},{dir:0,col:0xffd23a,s:.9});F.addFx("puff1",t00,t00+1.6,{a:"world",p:[fl.x,.15,fl.z]},{s:.9,col:0xe8e0d0});F.snd(t00,"pop");F.pop(t00+.45,w0,{a:"head",c:hc,dy:.8});
   if(op.it2){F.addFx("ring",tU,tU+1.6,{a:"hand",c:hc},{s:.6});F.pop(tU+.5,"بيب بوب!",{a:"hand",c:hc},"#7ff0ff");F.snd(tU+.5,"pop")}
   F.addFx("sparkle",tU+(fl.over?1:.6),tU+(fl.over?2.4:1.9),{a:"world",p:cp},{s:.9});
   if(B)B.on[1]=t1+.12;else if(iid){ik(iid,t1+.1,{m:"poof"});held=null}
   hc.P.push({t:t1+.2,x:fl.x,z:fl.z,y:0,eo:1});pose(hc,t1+.05,"stand");F.addFx("puff1",t1+.1,t1+1.5,{a:"world",p:[fl.x,.15,fl.z]},{s:.6,col:0xe8e0d0});te=t1+.25;
   if(op.it2&&IT[op.it2.id]&&fl.p==="steer")ik(op.it2.id,te,{m:"hand",c:hc,h:"L"})}
  else if(V.m==="on"&&T&&onSpot){// up on it: a hop onto a flat free place on its real top, then the pose up there
   const o=onSpot,yy=Math.max(0,o.y-(op.k==="sit"?.38:0)),CK=mkCheck(F,W),bk={P:hc.P.slice(),Q:hc.Q.slice(),Y:hc.Y.slice()};let okH=false;
   for(const h of[.55+o.y*.35,.85+o.y*.45,1.3+o.y*.5]){hc.P=bk.P.slice();hc.Q=bk.Q.slice();hc.Y=bk.Y.slice();
    if(op.k==="sit"){face(hc,ta,o.a||0,.3);pose(hc,ta,"hop");te=hop(hc,ta,.6+h*.12,o.x,o.z,yy,h);pose(hc,te,o.p,1)}
    else{pose(hc,ta,"hop");te=hop(hc,ta,.6+h*.12,o.x,o.z,yy,h);pose(hc,te,"stand");face(hc,te+.05,0,.34);te+=.36;pose(hc,te,o.p,1)}
    let bad=false;for(let tt=ta+.04;tt<te-.07&&!bad;tt+=.04)bad=CK.clash(hc,tt,CK.at(hc,tt),T);if(!bad){okH=h;break}}
   if(!okH){// no clean jump up there: he stays down and acts it out where he stands
    hc.P=bk.P.slice();hc.Q=bk.Q.slice();hc.Y=bk.Y.slice();pose(hc,ta,"cheer");te=ta+u;pose(hc,te,"stand");onTop=null}
   else{
   F.snd(te,"pop");F.addFx("puff1",te,te+1.6,{a:"world",p:[o.x,o.y,o.z]},{s:.7,col:0xe8e0d0});te+=u*.8;onTop={y:o.y,x:o.x,z:o.z,sp,h:okH}}}
  else if(V.m==="on"&&op.k==="sit"){// nowhere to sit on: he sits down on the floor right there
   pose(hc,ta,"sitf");F.addFx("puff1",ta+.3,ta+1.9,{a:"feet",c:hc},{s:.5,col:0xe8e0d0});te=ta+u+.4;pose(hc,te,"stand")}
  else if(V.m==="on"){// nothing to get on: he rises (comic hover) and comes back down
   pose(hc,ta,"hop");holdP(hc,ta);const p0=posAt(hc,ta);hc.P.push({t:ta+.7,x:p0.x,z:p0.z,y:1.6,ez:1});hc.P.push({t:ta+u+.3,x:p0.x,z:p0.z,y:1.6});hc.P.push({t:ta+u+.9,x:p0.x,z:p0.z,y:0,ez:1});
   pose(hc,ta+.7,"cheer");F.addFx("jet",ta+.6,ta+u+.4,{a:"feet",c:hc},{dir:0,col:0xffd23a,s:.8});F.addFx("sparkle",ta+.6,ta+1.8,{a:"head",c:hc},{});te=ta+u+1}
  else{pose(hc,ta,P);
   // the effect on (or toward) the target, timed with the pose
   if(op.k==="hide"&&it){const psl=W.poseSl(hero.A.I,P);let zf=.6;psl.forEach(q=>{if(q)zf=Math.max(zf,q.z1)});ik(it.id,ta+.2,{m:"front",c:hc,s:2.5,d:zf+.2});ik(it.id,te-.05,{m:"poof"});held=null;F.pop(ta+.5,(LEX.byK.hide&&LEX.byK.hide.w[0])||"وين راح؟",{a:"head",c:hc,dy:.9})}
   const X=V.x==="connect"&&it?"plug":V.x==="swap"&&it?"top":V.x==="pay"&&it?"give":V.x==="cover"&&it&&T&&!T.per&&/^(?:ال)?(?:غطا|غطاء|lid)/i.test(it.label||"")?"top":V.x,hand={a:"hand",c:hc},col=(it&&it.c)||0x6fc3ff;
   const FXT=typeof CT!=="undefined"&&CT.FX[V.x]||null;
   // what he pulls out comes out: a small thing lands on the floor beside it, what was in it comes up in his other hand
   const drawn=/^(remove|pull|take)$/.test(op.k)&&(win||good)&&T&&(T1=>T1!==f&&extract(T1,ta+u*.5,act))(op.tgt&&op.tgt!==T&&op.tgt.sup===T?op.tgt:T);
   if(op.obj&&IT[op.obj.id]&&(win||good)){const to=ta+u*.72;ik(op.obj.id,to,{m:"pop",h:"L"});F.tags.push({t0:to,t1:to+1.4,id:op.obj.id,txt:op.obj.label,L:1});F.addFx("sparkle",to,to+1.2,{a:"handL",c:hc},{s:.8});F.snd(to,"pop");F.pop(to+.1,"طلع!",{a:"head",c:hc,dy:.9},"#3ddc84")}
   if(FX2[V.x]||FXT)(FXT||FX2[V.x])(F,{c:hc,k:op.k,T,tc:T&&(T.per||T.ani)&&!T.sup&&!/^(faint|sleep)$/.test(T.st0)?F.cueOf(T):null,cp,mid:TB?[cx,cl((TB.y0+TB.y1)/2,.5,2.4),cz]:cp,n:[sp.x-cx,0,sp.z-cz],ta,te,i:(h0>>>oi)%97,good,say:op.say,it:it&&it.id},{hand,ik});
   if(FXT){}else if(V.hz){const n0=Math.ceil(ta*V.hz-V.hp),n1=Math.floor(te*V.hz-V.hp);for(let n=n0;n<=n1;n++){const ti=(n+V.hp)/V.hz;if(ti<ta+.15||ti>te)continue;F.addFx(X==="fix"?"spark1":"debris",ti,ti+(X==="fix"?.7:1.5),{a:"world",p:cp},{s:.45});F.snd(ti,"snap");F.shk.push([ti,.08,.2])}
    F.pop(ta+u*.55,(LEX.byK[op.k]&&LEX.byK[op.k].w[(h0>>>oi)%LEX.byK[op.k].w.length])||"طق!",{a:"world",p:cp})}
   else if(X==="stream"||X==="foam"||X==="cold"||X==="paint"){const C={stream:0x6fc3ff,foam:0xf4f8ff,cold:0xbfe8ff,paint:it&&IT[it.id]?0x3a86ff:0x3a86ff}[X];F.addFx("stream",ta+.25,te,hand,{to:cp,col:C,s:1});F.addFx(X==="foam"?"foam":"steam",ta+.6,te+.8,{a:"world",p:cp},{s:.9});F.snd(ta+.25,"pop")}
   else if(X==="suck"){F.addFx("whirl",ta+.25,te,{a:"world",p:cp},{to:null,s:.8});F.addFx("stream",ta+.25,te,{a:"world",p:cp},{to:null,col:0xd8d8d8,s:.7,toHand:1})}
   else if(X==="pour"){const tnt=(typeof CT!=="undefined"&&it?CT.tint(op,it):op.tint)||0x6fc3ff;F.addFx("arc",ta+.3,te,hand,{to:[cp[0],top+.05,cp[2]],h:.4,col:tnt,s:1});F.addFx("splash1",ta+.6,ta+1.9,{a:"world",p:[cp[0],top,cp[2]]},{s:.7,col:tnt})}
   else if(X==="blow"){F.addFx("wave1",ta+.2,ta+1.5,{a:"head",c:hc},{s:.8});F.addFx("puff1",ta+.5,ta+2.1,{a:"world",p:cp},{col:0xffffff,s:.8})}
   else if(X==="whirl"){F.addFx("whirl",ta+.4,te,hand,{to:cp,s:1})}
   else if(X==="tape"||X==="wrap"){const tp=ta+u*.6,pc={t:tp,kind:X,A:T,p:cp,n:[sp.x-cx,0,sp.z-cz],id:it&&it.id};F.patches.push(pc);
    // something in pieces, or torn, is pulled together by it (if the plan fails in the end it comes apart again)
    const tcu=T&&!T.per&&!T.ani&&F.cueOf(T);if(tcu&&/^(broken|exploded|torn)$/.test(cur(T))){const n0=tcu.S.length,CK=mkCheck(F,W);state(tcu,tp,"idle",.4);pc.md=.42;let bad=false;for(let tt=tp;tt<te+.05&&!bad;tt+=.08)bad=CK.clash(hc,tt,CK.at(hc,tt));if(bad){tcu.S.length=n0;pc.md=0}}
   if(it){ik(it.id,ta+u*.75,{m:"poof"});held=null}F.addFx("sparkle",ta+u*.6,ta+u*.6+1.2,{a:"world",p:cp},{s:.6});F.snd(ta+u*.6,"snap")}
   else if(X==="into"&&T&&T.per){const wc=F.cueOf(T);if(it){ik(it.id,ta+u*.6,{m:"hand",c:wc,h:"R"});held=null}F.addFx("sparkle",ta+u*.6,ta+u*.6+1.2,{a:"hand",c:wc},{s:.6})}
   else if(X==="into"){const tin=ta+u*.45,opn=/^(bucket|box|trash|pot|cup|barrel|sink|bag|crate|bowl|tray|kettle|cart|pickup|bed|fire_pit|toolbox|pan|balloon)$/.test(T?T.k:""),p=opn?[cx,Math.max(.1,top-.05),cz]:[cp[0]+(cx-cp[0])*.18,cp[1],cp[2]+(cz-cp[2])*.18];if(it){ik(it.id,tin,{m:"at",p,a:0,d:.4,h:opn?.5:.1,sink:opn?.5:.02,T});held=null}F.addFx("puff1",tin+.6,tin+2,{a:"world",p},{s:.5,col:0xffffff});F.snd(tin+.45,"pop");F.pop(tin+.55,"جوّا!",{a:"world",p:[p[0],p[1]+.7,p[2]]},"#7ff0ff")}
   else if(X==="cover"){F.patches.push({t:ta+u*.55,kind:"cover",A:T,p:[cx,top,cz],id:it&&it.id,tint:op.tint});if(it){ik(it.id,ta+u*.55,{m:"poof"});held=null}F.addFx("puff1",ta+u*.55,ta+u*.55+1.6,{a:"world",p:[cx,top,cz]},{col:0xffffff,s:.7})}
   else if((X==="plug"||X==="top"||X==="bury")&&T&&(T.per||X==="top"&&T.riders&&T.riders.some(r=>r.per))){// on a person (or on a thing somebody sits on): it lands on his head
    const wc=F.cueOf(T.per?T:T.riders.find(r=>r.per));if(it){ik(it.id,ta+u*.6,{m:"head",c:wc});held=null}F.addFx("sparkle",ta+u*.6,ta+u*.6+1.2,{a:"head",c:wc},{s:.6})}
   else if(X==="plug"||X==="top"||X==="bury"){if(it){// set on top, it stands on the thing's real surface; on what is too tall for that (or alive), it goes on the floor at its foot
     let rs=X==="top"&&T&&!airy(T)&&(!T.ani||op.rel==="on")?W.restOn(T,null,op.rel==="on"?4.3:null)||(op.rel==="on"?perch(W,T):null):null,pr=X==="plug"&&T&&!T.ani?W.pressOn(T,cp,sp.x-cx,sp.z-cz):null;
     // (not on the bar under a big screen, nor on a side somebody's clothes hang over)
     if(rs&&op.rel!=="on"&&W.topAt(T,rs.x,rs.z)>rs.y+.35)rs=null;if(pr&&W.A.some(B=>B!==T&&!W.FLAT.test(B.k)&&W.slabs(B).some(q=>q&&pr.p[1]>q.y0+.02&&pr.p[1]<q.y1-.02&&W.cdist(q,pr.p[0],pr.p[2])<.05)))pr=null;
     let tp=rs?[rs.x,rs.y,rs.z]:pr?pr.p:[cp[0],0,cp[2]];
     // (at its foot it comes out along the side facing him until it stands clear of everything)
     if(X!=="bury"&&T&&!rs&&!pr){const n0=Math.hypot(act.x-cx,act.z-cz)||1,nx=(act.x-cx)/n0,nz=(act.z-cz)/n0,SL=[];W.A.forEach(B=>{if(!W.FLAT.test(B.k))SL.push(...W.slabs(B))});
      for(let k=0;k<50;k++){if(!SL.some(q=>q.y0<.66&&q.y1>.05&&W.cdist(q,tp[0],tp[2])<.36))break;tp[0]+=nx*.07;tp[2]+=nz*.07}}
     ik(it.id,ta+u*.6,{m:"at",p:tp,n:pr?pr.n:[sp.x-cx,0,sp.z-cz],on:X!=="bury"&&!pr,T,rs:!!rs,pr:!!pr,up:op.rel==="on"?1:0});if(rs&&op.rel==="on")onIt={p:tp,a:Math.atan2(sp.x-cx,sp.z-cz)};held=null}F.addFx(X==="bury"?"puff1":"sparkle",ta+u*.6,ta+u*.6+1.2,{a:"world",p:cp},{s:.6,col:0xd2b07a})}
   else if(X==="shade"){ik(it.id,ta+.1,{m:"shade"});F.snd(ta+.1,"pop");F.snd(ta+.42,"snap");F.pop(ta+.5,(LEX.byK.open&&LEX.byK.open.w[0])||"هوب!",{a:"head",c:hc,dy:1.9});F.addFx("sparkle",ta+.4,ta+1.6,{a:"head",c:hc,dy:1.6},{s:1.1});te+=.5;
    if(T&&T.per){const tc=F.cueOf(T);if(tc&&!T.sup){gaze(tc,ta+u*.4,Math.atan2(act.x-T.x,act.z-T.z),.3,good?"laugh":"shocked");pose(tc,ta+u*.5,good?"laugh":"shocked")}}}
   else if(X==="give"&&T.per){if(it){ik(it.id,ta+u*.55,{m:"hand",c:F.cueOf(T),h:"R"});held=null}const tc=F.cueOf(T);if(tc&&!T.sup){pose(tc,ta+u*.6,good?"laugh":"shocked");gaze(tc,ta+u*.5,Math.atan2(act.x-T.x,act.z-T.z),.3,good?"laugh":"shocked")}}
   else if(X==="eat"||X==="drink"){if(it){ik(it.id,ta+u*.7,{m:"poof"});held=null}F.addFx(X==="eat"?"debris":"bubbles",ta+.4,ta+u,{a:"head",c:hc},{s:.25,col:0xd9a55a});F.addFx("sparkle",te,te+1.2,{a:"head",c:hc},{s:.9});F.pop(te,"😋",{a:"head",c:hc,dy:.9});pose(hc,te,"cheer");te+=.6}
   else if(X==="wear"){const tw=ta+u*(V.then?.38:.6);if(it){ik(it.id,tw,{m:"head",c:hc});held=null}if(V.then)pose(hc,tw+.05,V.then,1);if(V.then)F.pop(tw+.15,["كشخة!","وش رايكم؟","مقاسي بالضبط!"][(h0>>>oi)%3],{a:"head",c:hc,dy:.95},"#ff8ad8");F.addFx("sparkle",ta+u*.6,ta+u*.6+1.2,{a:"head",c:hc},{s:.6})}
   else if(X==="call"){F.addFx("ring",ta+.2,te,hand,{s:.6});F.bub(ta+.3,te+.2,H,SAY.call[(h0>>>oi)%2])}
   else if(X==="read")F.bub(ta+.3,te+.3,H,SAY.read[(h0>>>oi)%SAY.read.length]);
   else if(X==="film"){F.flash.push([ta+.6,.25]);F.addFx("flare",ta+.55,ta+1.7,hand,{s:.5})}
   else if(X==="notes"||X==="play"){F.addFx("notes",ta+.2,te,X==="play"?hand:{a:"head",c:hc},{s:.8});if(X==="play")F.pop(ta+u*.4,"بيب بوب!",{a:"hand",c:hc},"#7ff0ff")}
   else if(X==="pray")F.addFx("sparkle",ta+.4,ta+1.6,{a:"head",c:hc},{s:1});
   else if(X==="lol")F.pop(ta+.35,"هههه!",{a:"head",c:hc,dy:.9},"#ffe14d");
   else if(X==="cheer"){F.addFx("sparkle",ta+.3,ta+1.5,{a:"head",c:hc},{s:1});F.pop(ta+.35,"كفو!",{a:"head",c:hc,dy:.9},"#3ddc84")}
   else if(X==="stars"){F.addFx("stars",ta+.4,te,{a:"head",c:hc},{s:.8});F.snd(ta+.3,"boom");F.pop(ta+.3,"طاااح!",{a:"head",c:hc,dy:.9},"#ff8a1e")}
   else if(X==="grr"){F.pop(ta+.3,GRR[(h0>>>oi)%3],{a:"head",c:hc,dy:.9},"#ff4b5c");F.addFx("wave1",ta+.3,ta+1.5,{a:"head",c:hc},{s:.7})}
   else if(X==="order"){F.pop(ta+.3,"يلا يلا!",{a:"head",c:hc,dy:.9},"#ffe14d");F.snd(ta+.3,"pop")}
   else if(X==="magic"){F.addFx("whirl",ta+.3,te,hand,{to:cp,s:1});F.addFx("sparkle",ta+.8,ta+2,{a:"world",p:cp},{s:1.2});F.pop(ta+.7,"أبرا كدابرا!",{a:"head",c:hc,dy:.9},"#c77dff");F.snd(ta+.6,"pop")}
   else if(X==="calm"){F.addFx("sparkle",ta+.5,ta+1.7,{a:"world",p:cp},{s:.7});if(T&&T.per&&!T.sup&&!/^(faint|sleep)$/.test(T.st0)){const tc=F.cueOf(T);pose(tc,ta+u*.6,good?"laugh":"stand")}}
   else if(X==="shout"||X==="scare"||X==="distract"){F.addFx("wave1",ta+.2,ta+1.5,{a:"head",c:hc},{s:1});F.pop(ta+.3,X==="scare"?"بخ!":X==="shout"?"هييي!":"يووو!",{a:"head",c:hc,dy:.8},"#ff8ad8");if(T&&(T.per||T.ani)&&!T.sup){const tc=F.cueOf(T);if(tc)pose(tc,ta+.6,T.per?"shocked":X==="distract"?"idle":"scared")}}
   else if(X==="jump"){F.addFx("puff1",ta+.1,ta+1.7,{a:"feet",c:hc},{s:.5,col:0xe8e0d0})}
   else if(X==="zzz"){F.addFx("zzz",ta+.4,te,{a:"head",c:hc},{s:.8})}
   else if(X==="heat"){F.addFx("heat",ta+.2,te,{a:"world",p:cp},{s:.8});F.addFx("steam",ta+.6,te+.6,{a:"world",p:cp},{s:.6})}
   else if(X==="wipe"||X==="wash"){F.addFx(X==="wash"?"foam":"sparkle",ta+.3,ta+1.5,{a:"world",p:cp},{s:.6})}
   else if(X==="drip"){F.addFx("drip",ta+.3,te,hand,{col:0x6fc3ff,h:1.2,spread:.1})}
   else if(X==="dig"||X==="dust"){F.addFx("dust",ta+.2,te,{a:"feet",c:hc},{col:W.ctx.dust||W.ctx.sand||0xd2b07a,s:.8})}
   else if(X==="switch"||X==="zap"){F.addFx(X==="zap"?"zap1":"spark1",ta+u*.5,ta+u*.5+1,{a:"world",p:cp},{s:.5});F.snd(ta+u*.5,"snap")}
   else if(X==="stir"){F.addFx("steam",ta+.3,te+.4,{a:"world",p:[cx,top,cz]},{s:.6});F.addFx("bubbles",ta+.3,te,{a:"world",p:[cx,top,cz]},{s:.5})}
   else if(X==="cut"){F.addFx("spark1",ta+u*.5,ta+u*.5+.7,{a:"world",p:cp},{s:.4});F.snd(ta+u*.5,"snap")}
   else if(X==="pull"||X==="push"||X==="lift"||X==="open"||X==="hold"){if(!drawn)F.addFx("dust",ta+.2,te,{a:"world",p:[cp[0],0,cp[2]]},{col:0xd8d0c0,s:.5});if(T&&!T.per&&!drawn&&!(X==="lift"&&hoist(T,ta,te,P,good))&&!T.riders.length)F.wob=(F.wob||[]).concat([{A:T,t0:ta+.2,t1:te,k:X==="lift"?"hold":X,s:cl(1.3/Math.max(TB.hx,TB.hz),.4,1)}])}
   else if(X==="use"||X==="sparkle"){F.addFx("sparkle",ta+u*.5,ta+u*.5+1.2,{a:"world",p:cp},{s:.6})}}
  /* how it went for this step: the problem gets a little better (right item) or worse (wrong one). The last one says nothing: what it does to
     the problem is seen, under his hands (the end, below) */
  // (the fire he lit burns from here on)
  if(op.lit&&T&&T!==f&&!T.per&&cur(T)==="off"){state(F.cueOf(T),te-.1,"on",.5);F.addFx("fire",te-.1,te+60,{a:"world",p:[T.x,.3,T.z]},{s:.7});F.addFx("puff1",te-.1,te+1.2,{a:"world",p:cp},{s:.7,col:0x6a6460});F.snd(te-.1,"roar");F.pop(te,"ولعت!",{a:"world",p:[cp[0],cp[1]+1.1,cp[2]]},"#ff8a1e")}
  const tr=te+.05,mv=good?-Math.max(1,Math.round(m/Math.max(1,nOp-oi)*(win?1:.5))):1;if(!fin){m=cl(m+mv,win?1:2,11);F.meter.push([tr,m]);
  // (it is this one that does it, and the rest is something else: «سديت الماسورة ونشفت الأرض». It is solved here, not at the end)
  if(win&&good&&T===f&&!f.per&&!f.ani&&!onTop&&/^(touch|near|place|proj)$/.test(V.m)&&!ops.some((o,i)=>i>oi&&!o.skip&&(o.tgt===f||o.a===f||o.b===f||!o.tgt&&!/^(self|run|face)$/.test((VB[o.k]||VB.use).m)))){const c=F.cueOf(f),s=R.ok[f.st0]||"idle",n0=c.S.length;if(s!==cur(f)){const CK=mkCheck(F,W),t0=te-.2;state(c,t0,s,.6);let bad=false;for(let q=t0;q<te+.7&&!bad;q+=.08)bad=CK.clash(hc,q,CK.at(hc,q));if(bad)c.S.length=n0;else{F.addFx("sparkle",t0,t0+1.2,{a:"world",p:fC},{s:1});F.snd(t0,"magic")}}}
  const pk=T&&T!==f&&T!==H?[cx,cl(top*.55,.6,2.6)+1.2,cz]:[fC[0],fC[1]+1.2,fC[2]];if(!good){F.pop(tr+.06,"؟!",{a:"world",p:pk},"#ff4b5c");F.snd(tr+.06,"snap")}}
  const tE=fin?te+.06:tr+.2;
  // the shot of the act: the hero and the target together (a two-shot that drifts in), then the result on the target
  // (framed on everywhere he is during it: a rise lifts him two metres, a climb puts him on top of the thing)
  const hp=posAt(hc,ta),hh=H.I.h*H.I.g.scale.x,subj=[];let upY=0;const ts=hiS?hiS-.1:Math.min(ta-.3,tSh+(tSh>tW?.05:0));for(let q=ts;q<=tE;q+=.1){const p=posAt(hc,q);upY=Math.max(upY,p.y||0);subj.push([p.x,(p.y||0)+(hi?1.15:0),p.z],[p.x,(p.y||0)+hh+.2,p.z])}
  if(pl){const q=pl.q;[-1,1].forEach(a=>[-1,1].forEach(b=>subj.push([q.x+a*W.ext(q,1,0),q.y0,q.z+b*W.ext(q,0,1)],[q.x+a*W.ext(q,1,0),q.y1,q.z+b*W.ext(q,0,1)])))}
  // (with whoever is up on it, whole: the man on top of the ladder is not a pair of shoes)
  const upon=T?T.riders.filter(r=>r.per):[];if(T)pts3(W,T).concat(...upon.map(r=>pts3(W,r))).forEach(p=>subj.push(p));const lowY=y=>upon.length||hi?y:Math.min(y,2.2+upY*.8);if(V.x==="shade")subj.push([hp.x-1.2,5.1,hp.z],[hp.x+1.2,5.1,hp.z]);
  // whoever is standing right beside him while he does it is in the picture with him: framed as one group with him (never a
  // stranger blocking the lens), though still never allowed to hide him or what he is working on
  const co=hi?[]:W.A.filter(A=>(A.per||A.ani)&&A!==T&&!A.sup&&!(T&&A.sup===T)&&(()=>{const c=F.cueOf(A),p=c?posAt(c,ta):A;return Math.hypot(p.x-A.x,p.z-A.z)<.3?W.cdist(W.box(A),hp.x,hp.z)<2.1:Math.hypot(p.x-hp.x,p.z-hp.z)<2.6})());
  co.forEach(A=>pts3(W,A).forEach(p=>subj.push(p)));
  // (the lens stands on the side he is looking to, so it is his face we see and not the back of his shmagh)
  const side=hp.x<cx?-1:1,hy=angL(0,yawAt(hc,ta+.1),1)*180/PI,yw0=T&&T!==H?cl(Math.abs(hy)>165?-side*34:hy*.42,-38,38):cl(-side*18+yaw0*.4,-40,40),AS=actShot(F,W,hc,T,ta+u*.55,subj,yw0,lowY),yw=AS.y,fd=AS.fd;view=AS.q;
  const sa=AS.s,sb=aim([fd.c[0],lowY(fd.c[1])-(upon.length?0:.1),fd.c[2]],yw+side*5,AS.pt-2,Math.max(5,fd.d),32);
  // (the way up the ladder has a picture of its own: all of it, him and what he goes up to)
  if(hiS){const Q=pts3(W,T);for(const q of[hi.s,hi.b,hi])Q.push([q.x-.5,0,q.z],[q.x+.5,hh,q.z]);Q.push([hi.x,upH+hh,hi.z]);const A3=actShot(F,W,hc,T,ts-.9,Q,yw,y=>y*.94,7),d=Math.max(6.6,A3.fd.d*1.02);F.shots.push({t0:tSh+(tSh>tW?.05:0),t1:ts,a:A3.s,b:aim(A3.s.l,A3.y+side*3,A3.pt-1,d,32),who:[H],co:[T]})}
  // (something big, him small beside it: when his hands are on it the lens goes in on them)
  let tC=0;const near0=/^(touch|near|give)$/.test(V.m)&&T&&T!==H&&!pl&&!gp&&!fl&&te-ta>1.2&&Math.hypot(sa.e[0]-sa.l[0],sa.e[1]-sa.l[1],sa.e[2]-sa.l[2])>8.4;
  if(near0){const q=posAt(hc,ta+u*.6),y=q.y||0,Q=[[q.x,y+hh+.15,q.z],[q.x,y+1.1,q.z],[cp[0]-.45,cp[1]-.5,cp[2]],[cp[0]+.45,cp[1]+.6,cp[2]]],A2=actShot(F,W,hc,T,ta+u*.6,Q,yw,y=>y,4.6);if(A2.q<.42){tC=ta+u*.34;const d=Math.max(4.4,A2.fd.d);
    F.shots.push({t0:ts,t1:tC,key:[ta+.05,tC-.05],a:sa,b:sb,who:[H].concat(T),co});F.shots.push({t0:tC,t1:tE,key:[tC+.05,Math.min(tE,te+.3)],a:A2.s,b:aim(A2.fd.c,A2.y+side*4,A2.pt-2,d,32),who:[H],co:co.concat(T)})}}
  if(!tC)F.shots.push({t0:ts,t1:tE,key:[ta+.1,Math.min(tE,te+.3)],a:sa,b:sb,who:[H].concat(T&&T!==H?[T]:[]),co});
  if(fin){finS=F.shots[F.shots.length-1];finT={T,V,good,onTop,P,cp,op}}t=tE;let tIns=0;
  // (on top of it, where he said: a look at that too)
  if(!pl&&onIt){const b=D&&D.box;if(b){const h=b.y1-b.y0,w=(b.x1-b.x0)/2,d=(b.z1-b.z0)/2,a=onIt.a,[x,y,z]=onIt.p;pl={p:[x,y,z],q:{x,z,c:Math.cos(a),s:Math.sin(a),hx:w,hz:d,y0:y,y1:y+h},top:1}}}
  if(pl&&!pl.in){const s=placeShot(F,W,t+.3,pl);F.shots.push({t0:t,t1:t+1.45,ins:1,who:[],place:1,pts:s.P,a:s.a,b:s.b});if(op.pw)F.pop(t+.12,op.pw,{a:"world",p:[pl.p[0],Math.min(pl.top?9:2.2,pl.p[1]+(pl.y0||0)+(pl.q.y1-pl.q.y0)+.75),pl.p[2]]},"#7ff0ff");t+=1.45;tIns=t}
  // off the top of whatever he climbed; out of a close step-in
  leave=()=>{if(onTop){const s2=onTop.sp,h=onTop.h||.5,d=.6+h*.12;
   if(onTop.sit){pose(hc,t,"stand");hop(hc,t+.05,.5,s2.x,s2.z,0,onTop.y<.7?.3:.12);t+=.6}
   else{const q=posAt(hc,t);if(onTop.c)face(hc,t,Math.atan2(s2.x-q.x,s2.z-q.z),.3);t=hop(hc,t,d,s2.x,s2.z,0,h*(onTop.c?1:.8));pose(hc,t-d,"hop");pose(hc,t,"stand")}
   if(onTop.c){const c=onTop.c;c.on[1]=t+.2;c.eng[1]=t+.24;F.addFx("puff1",t+.05,t+1.6,{a:"world",p:[onTop.x,.3,onTop.z]},{s:.8,col:0xffffff});F.snd(t+.05,"pop")}}
  else if(stepD>.04){const q=posAt(hc,t);if(Math.hypot(q.x-sp.x,q.z-sp.z)>.04){holdP(hc,t);pose(hc,t,"stand");if(stepD>.6){t=walk(hc,t,[{x:sp.x,z:sp.z}],2.2,"walk");pose(hc,t,"stand")}else{const dt=cl(stepD/1.6,.2,.6),P0=hc.P.slice(),CK=mkCheck(F,W),hits=(a,b)=>{for(let q=a;q<=b;q+=.05)if(CK.clash(hc,q,CK.at(hc,q)))return true;return false};hc.P.push({t:t+dt,x:sp.x,z:sp.z,y:0,ez:1});
    // (his skirt would brush the corner of the desk on the way back: he straightens up where he is)
    if(hits(t+.04,t+dt+.2)){const P1=hc.P;hc.P=P0;if(hits(t+.04,t+dt+.2))hc.P=P1}t+=dt}}}};
  if(fin){F.caps[F.caps.length-1].t1=t;prev=op;return}
  // (what he does next is up there too: he stays up)
  if(onTop&&onTop.hi){const n=ops.find((o,i)=>i>oi&&!o.skip);if(n&&!n.by&&!n.rig&&n.k!=="kick"&&(n.tgt||f)===T&&!/^(under|beside|front|behind|between|floor|self)$/.test(n.rel||"")&&((VB[n.k]||VB.use).m==="touch"||/^(pour|fill)$/.test(n.k))){pose(hc,t,"stand");upL={T,G:onTop.G,c:onTop.c,hi:Object.assign({},hi,{old:null,G:null})};F.caps[F.caps.length-1].t1=t;prev=op;return}}
  upL=null;leave();leave=null;
  // (back to him as he climbs down or steps back out of it: never left off the picture on somebody's face)
  if(tIns&&t-tIns>.65){const Q=[];for(let q=tIns;q<=t;q+=.1){const p=posAt(hc,q);Q.push([p.x-.4,p.y||0,p.z],[p.x+.4,(p.y||0)+hh+.3,p.z])}if(T)pts3(W,T).forEach(p=>Q.push(p));
   const g=fitD(Q,yw,14,32),l=[g.c[0],Math.min(g.c[1],2.2+upY*.6),g.c[2]],d=Math.max(5.6,g.d*1.1),sk=[T,H].filter(Boolean);F.shots.push({t0:tIns,t1:t,a:goodShot(W,l,yw+side*4,13,d,32,sk),b:goodShot(W,l,yw+side*2,14,d*1.04,32,sk),who:[H],co:co.concat(T&&T!==H?[T]:[]),back:1})}
  F.caps[F.caps.length-1].t1=t;prev=op};
 // every step is compiled, then checked: if on his way there, at it, or on his way back he touches anybody or anything, the same step is
 // compiled again from the next good place, and so it is if from there he or what he does is hidden; the first clean one in plain sight is
 // the film (none: the one that touches least, then the one seen best)
 // (sixteen more goes for the whole film at most: a phone compiles it too)
 F.tries=[];let left=16;
 // a pump is pumped and a jack is cranked, whatever the verb was (cine3d-tools.js)
 if(typeof CT!=="undefined"&&opt.thing)try{CT.sense(ops,{W,f,opt})}catch(e){console.warn("tools: "+(e&&e.stack||e))}
 // whoever he sent for, and what the people of the scene do themselves (cine3d-help.js)
 const SOLO=typeof CM!=="undefined"?CM.KEYS:/^$/,HX=opt.help&&typeof CH!=="undefined"&&ops.some(o=>o.k==="come"||o.by||o.rig||SOLO.test(o.k))?CH.make({F,W,f,H,hc,win,h0,ops,said,nOp,yaw0,fC,fp,IT,ik,cur,opt,cast0,LISTS,snap,back,SAY,VB,get t(){return t},set t(v){t=v},get m(){return m},set m(v){m=v},get held(){return held},set held(v){held=v},get held2(){return held2},set held2(v){held2=v},set prev(v){prev=v},set got(A){got=A}}):null;
 // what he goes off and does with his whole body: away and back, on wheels, on a beast, through the water… (cine3d-moves.js)
 const MX=HX&&typeof CM!=="undefined"?CM.make(HX.E.X,HX.E):null;
 // what he does to one thing with another: tied to it, pulled by it, put on it (cine3d-rig.js)
 const RX=HX&&typeof CRG!=="undefined"?CRG.make(HX.E.X,HX.E):null;
 ops.forEach((op,oi)=>{if(op.skip){F.tries.push({k:op.k,sp:1,ok:true,joined:1});return}
  if(RX&&op.rig&&(!op.by||op.pumps)){const s0=snap();let r=false;try{r=!!RX.step(op,oi)}catch(e){console.warn("rig: "+(e&&e.stack||e))}if(r){F.tries.push({k:op.k,rig:op.rig,sp:1,ok:true});return}back(s0);for(let i=oi+1;i<nOp;i++)if(ops[i].skip===oi+1)ops[i].skip=0}
  if(MX&&!op.by&&SOLO.test(op.k)){const s0=snap();let r=false;try{r=!!MX.step(op,oi)}catch(e){console.warn("moves: "+(e&&e.stack||e))}if(r){F.tries.push({k:op.k,sp:1,ok:true});return}back(s0);for(let i=oi+1;i<nOp;i++)if(ops[i].skip===oi+1)ops[i].skip=0}
  if(op.k==="come"||op.by){const s0=snap();let r=false;try{r=!!HX&&HX.step(op,oi)}catch(e){console.warn("help: "+(e&&e.stack||e))}if(!r)back(s0);F.tries.push({k:op.k,by:1,ok:!!r});return}
  const s0=snap(),no=[];let bn=1e9,bl=[],bt=0,bw=0,v=0,ok=false;for(;v<8&&(!v||left-->0);v++){if(v)back(s0);const t0=t,L=no.slice();step(op,oi,L);if(!more&&v)break;const n=touch(t0,t),s=(n?10+n:0)+view;if(s<bn){bn=s;bl=L;bt=n;bw=view}if(s<.24){ok=true;break}if(!more)break;no.push(where)}
  if(!ok){back(s0);step(op,oi,bl)}F.tries.push({k:op.k,v,n:bt,q:+bw.toFixed(2),lost})});
 F.late.forEach(fn=>fn(t));
 /* 4) the climax: slow motion on the moment it is decided */
 const off0=A=>{const c=F.cueOf(A);return!!c&&!!c.off&&c.offT<tc-.7}   // (off0: he got off it earlier, to do something)
 const okSt=A=>R.ok[A.st0]||(A.per?"clap":"idle"),badSt=A=>{const s=R.bad[A.st0]||(A.per?"panic":A.st0);if(A.per||A.ani||!/^(stuck|flat|fallen)$/.test(s))return s;
  // (tipped over, up in the air or on top of something by now: it does not sink back into the hole it has left)
  const c=F.cueOf(A),q=c&&c.tf&&c.tf.length?c.tf[c.tf.length-1]:null;return q&&(Math.abs(q.rx||0)>.5||Math.abs(q.rz||0)>.5||(q.y||0)>.3)||A.sup||(A.y||0)>.05?cur(A):s};
 const things=W.A.filter(A=>!A.per&&!A.ani&&(A===f||!/^(idle|on|open)$/.test(A.st0)));
 /* what the last act does to the problem is seen while his hands are on it, and why:
    it works           → it comes right under his hands; then he steps back, turns to us, and cheers
    it does not hold   → it comes right, he turns to us pleased with himself, and then it gives, for a reason that is said (the tape came off)
    it does nothing    → a silence, then he loses his temper and kicks it. That does it (by luck), or makes it worse
    it turns on him    → at once */
 const L0=finT||{},lop=L0.op||ops[ops.length-1]||{},lgood=finT?L0.good:!(lop.it&&!lop.by&&!lop.rig&&!fits0(lop.it.id)),NOFAKE=/^(call|shout|sing|dance|pray|read|say|sorry|wait|look|film|run|trip|laugh|cry|sleep|eat|drink|play|jump|hide|scare|wave|breathe|earplug|wear|shade|heal|sit|sleep)$/;
 const swept0=()=>win&&/^(sweep|tidy|suck)$/.test(lop.k)&&L0.T===f&&/^(plate|cup|finjan|egg|food|juice|milk|teapot|bulb|sand|papers|sweets)$/.test(f.k)&&/^(broken|spill|exploded|fallen|dirty)$/.test(f.st0)&&!f.riders.length;
 const mode=oc==="backfire"?"back":win?(oc==="absurd_win"&&!lgood?"luck":"ok"):lgood&&!NOFAKE.test(lop.k)&&lop.rel!=="self"&&!f.per&&!f.ani?"fake":"worse";
 const okAll=(at,d)=>things.forEach(A=>{if(A===f&&swept0())return;const s=okSt(A);if(s!==cur(A))state(F.cueOf(A),at,s,d)}),stuckBy=(a,b)=>{const CK=mkCheck(F,W);for(let q=a;q<=b;q+=.07)if(CK.clash(hc,q,CK.at(hc,q)))return true;return false};
 let tc=t+.12,tf=0,tS=t,tH=0,kicked=0;const out=()=>{if(leave){const l=leave;leave=null;pose(hc,t,"stand");l()}};
 if(L0.onTop&&!((lop.then||L0.onTop.hi)&&!L0.onTop.sit)||!finT)out(),tS=t,tc=t+.12;
 if(mode==="ok"||mode==="fake"){
  // (does it come right with him that close? else he steps back first)
  if(leave){const S0=F.cues.map(c=>c.S.slice());okAll(tc,.6);const bad=stuckBy(tc-.05,tc+.75);F.cues.forEach((c,i)=>{if(S0[i])c.S=S0[i]});if(bad){out();tc=t+.12;tS=t}}
  if(leave){t=tc+.62;tS=t;out()}else if(!tH)t=Math.max(t,tc+.1);tH=t;
  if(mode==="fake"){tf=tc;okAll(tf,.6);F.addFx("sparkle",tf,tf+1.2,{a:"world",p:fC},{s:1.2});F.snd(tf,"magic");F.pop(tf+.25,"تمام!",{a:"world",p:[fC[0],fC[1]+1.2,fC[2]]},"#3ddc84");tc=Math.max(tH+1.45,tf+1.9)}}
 else if(mode==="back"){tc=t+.02;out();t=tc;tS=tc+.35;tH=tc}
 else{const T=L0.T,tb=t;F.pop(tb+.1,"…",{a:"world",p:[fC[0],fC[1]+1.2,fC[2]]},"#cfd8ff");F.pop(tb+.62,lop.k==="call"?"ما أحد رد!":"ما صار شي!",{a:"head",c:hc,dy:.9},"#ffd23a");F.snd(tb+.1,"tick");F.snd(tb+.45,"tick");
  if(leave)pose(hc,tb+.05,"stand");
  // (temper: the foot lands on a beat of the kick's own swing)
  const hz=VB.kick.hz,ti=(Math.ceil((tb+1.5)*hz-VB.kick.hp)+VB.kick.hp)/hz,q0=hc.Q.slice(),near=leave&&!L0.onTop&&T&&T===f&&!T.per&&!T.ani&&/^(touch|near)$/.test((L0.V||{}).m)&&(L0.V.d||0)<.6;
  if(near){pose(hc,ti-.36,"kick");if(stuckBy(ti-.4,ti+.2)){hc.Q=q0.slice()}else kicked=1}
  if(kicked){tc=ti;F.wob=(F.wob||[]).concat([{A:f,t0:ti,t1:ti+.5,k:"push",s:.9}]);F.addFx("burst",ti,ti+.5,{a:"world",p:L0.cp},{s:.7,col:0xffe14d});F.pop(ti-.3,"يلا عاد!",{a:"head",c:hc,dy:.9},"#ff8a1e");F.snd(ti,"boom");t=ti+.5;tS=t;pose(hc,t-.08,"stand");out()}
  else{out();tS=Math.max(tS,tb+.05);tc=Math.max(t,tb+1.5);const l0=hc.Q.slice();pose(hc,tc-.42,"angry");if(stuckBy(tc-.45,tc+.3))hc.Q=l0;F.pop(tc-.4,"يلا عاد!",{a:"head",c:hc,dy:.9},"#ff8a1e");F.shk.push([tc-.05,.3,.3]);F.snd(tc-.05,"boom");t=tc+.4}
  tH=Math.max(t,tc+.45)}
 if(finS&&tS>finS.t0+.4&&!F.shots.some(s=>s!==finS&&s.t0>=finS.t1-.01)){finS.t1=tS}else if(finS)tS=Math.min(tS,Math.max(...F.shots.map(s=>s.t1)));
 // (what lay there in pieces and was swept up is gone: it is not a new cup)
 const swept=swept0();
 if(swept){const c=F.cueOf(f);c.shr=[tc-.15,tc+.5];c.hid=(c.hid||[]).concat([[tc+.5,1e9]]);F.addFx("sparkle",tc+.35,tc+1.6,{a:"world",p:[fC[0],.3,fC[2]]},{s:1.1})}
 // (water that was wiped up is gone)
 if(win&&/^(dry|sweep|suck|tidy|wash|move|expel)$/.test(lop.k))W.A.filter(A=>A.k==="puddle"&&!A.ext).forEach(A=>{const c=F.cueOf(A);if(c&&!c.gone){c.shr=[tc,tc+.6];c.hid=(c.hid||[]).concat([[tc+.6,1e9]])}});
 const tX=Math.max(tc,tH)+1.35,riders=W.A.filter(A=>A.sup&&A.per&&!A.at&&!off0(A));
 // the problem and whoever is on it, and the hero beside it (he cheers there: arms a metre over his head)
 const gP=grpPts(W,f);{const hh=H.I.h*H.I.g.scale.x;for(const q of[tS,tH,tX]){const p=posAt(hc,q);gP.push([p.x-.6,p.y||0,p.z-.6],[p.x+.6,(p.y||0)+hh+.9,p.z+.6])}}
 const gC=grpC(gP),gS=[f,H].concat(f.riders||[],f.sup||[]),gY=cl(gC[1],1.3,2.4);
 const dwn=(q,k)=>{const d=Math.hypot(q.e[0]-q.l[0],q.e[1]-q.l[1],q.e[2]-q.l[2])*Math.tan(q.f*PI/360)*k;q.l[1]+=d;q.e[1]+=d;return q};// (the verdict is stamped over the picture's top: what it is about stands below it)
 const cd=Math.max(6.2,fitD(gP,yaw0*.5,8,32).d*1.16),help=F.cues.some(c=>c.A.help);let gs=null;
 if(help){// (with a fire truck, a crane, a crowd… round it: from wherever he and it are in plain sight)
  gs=groupShot(F,W,hc,tH,gP,yaw0*.5,8,1.2,32,1);const y=gs.y,d=s=>Math.hypot(s.e[0]-s.l[0],s.e[1]-s.l[1],s.e[2]-s.l[2]),b=aim([gC[0],gY,gC[2]],y+3,gs.pt+1,d(gs.s)*1.02,gs.s.f);F.shots.push({t0:tS,t1:tX,len:1.75,who:[f,H],co:W.A.filter(A=>A!==f&&A!==H&&(A.per||A.ani||A.help)),a:aim([gC[0],gY,gC[2]],y-5,gs.pt,d(gs.s),gs.s.f),b:dwn(b,.24)})}
 else F.shots.push({t0:tS,t1:tX,len:1.75,who:[f,H],a:goodShot(W,[gC[0],gY,gC[2]],yaw0*.5-4,8,cd*1.1,32,gS),b:dwn(goodShot(W,[gC[0],gY,gC[2]],yaw0*.5+8,9,cd*1.12,32,gS),.24)});
 if(held&&oc!=="backfire"&&!(win&&IT[held]&&IT[held].keys[IT[held].keys.length-1].m==="shade")){ik(held,tH+.05,{m:"poof"});held=null}if(held2){ik(held2,tH+.05,{m:"poof"});held2=null}
 F.slow.push(win?[tc-.05,tc+.45,.5]:[tc-.1,tc+.5,.4]);if(!win)F.flash.push([tc,.35]);if(mode!=="ok")F.shk.push([tc,win?.2:.4,.9]);
 // anyone sitting on the problem gets off it first (a hop to a free spot next to it)
 // riders jump off — onto a free spot, along an arc that touches nobody (every place around the seat is tried); else they stay seated
 const hpC=posAt(hc,tc),avoid=[{x:hpC.x,z:hpC.z,r:.9}],CK=mkCheck(F,W);
 riders.forEach((A,i)=>{const c=F.cueOf(A),t0=tc-.55-i*.1,bk={P:c.P.slice(),Q:c.Q.slice(),Y:c.Y.slice()};
  for(const s of W.spots(A.sup,{d:.15,ign:[A],avoid})){hop(c,t0,.5,s.x,s.z,0,.5);pose(c,t0,"hop");pose(c,t0+.5,"stand");pose(c,tc-.05,win?okSt(A):"panic");c.off=1;c.offT=t0+.5;
   let bad=false;for(let tt=t0;tt<=tc+.7&&!bad;tt+=.05)bad=CK.clash(c,tt,CK.at(c,tt));
   if(!bad){avoid.push({x:s.x,z:s.z,r:1});return}
   c.P=bk.P.slice();c.Q=bk.Q.slice();c.Y=bk.Y.slice();c.off=0}});
 // (the moment it is decided he turns to us: whether he cheers, panics or sits there seeing stars, it is his face that tells it)
 const toUs=yaw0*.6*PI/180,hc0=hc;
 // (round with his arms down, the short way or the long one, all the way or as far as nobody is touched, as they really are at that moment)
 const turnUs=(t0,d,then,hc=hc0,to=toUs)=>{const cur=yawAt(hc,t0),s=angL(cur,to,1)-cur,Q0=hc.Q.slice(),Y0=hc.Y.slice(),CK=mkCheck(F,W);if(Math.abs(s)<.15)return false;
  // (every way round is acted out and checked at every moment with the body he really has then, arms still coming down and all)
  const act=(a1,v)=>{hc.Q=Q0.slice();hc.Y=Y0.slice();pose(hc,t0,"stand");const dd=d*Math.min(1.35,Math.max(.7,Math.abs(a1-cur)/2.2));hc.Y.push({t:t0,v:a1,d:dd,f:cur});pose(hc,t0+d+.02,v);for(let q=t0+.04;q<t0+d+1.5;q+=.06)if(CK.clash(hc,q,CK.at(hc,q),null,1))return false;return true};// (a gesture of somebody else's in his way: it is they who will hold it back)
  const L=[s,s-Math.sign(s)*2*PI,s*.85,s*.7,s*.5].map(q=>cur+q);for(const v of[then].concat((FALL[then]||[]).filter(q=>q!=="stand").slice(0,2)))for(const a1 of L)if(act(a1,v))return true;
  hc.Q=Q0;hc.Y=Y0;return false};
 // (no arms up over a disaster: his hands go to his head, and then to his face)
 const down=q=>{pose(hc,q,"oops");const l0=hc.Q.slice();pose(hc,q+.95,"cry");if(stuckBy(q+.95,q+1.6))hc.Q=l0};
 if(win){stains(F,W,tc,1);F.ropes.forEach(q=>{if(q.link)q.t1=Math.min(q.t1,tc)});}
 // (whoever was stuck half-way up the escalator comes down with it, the lowest first, and steps off at its foot)
 if(win)W.A.filter(A=>A.k==="escalator").forEach(E=>{const L=E.riders.filter(r=>r.per&&r.at).map(r=>({r,c:F.cueOf(r)})).filter(q=>q.c&&!q.c.off).sort((a,b)=>posAt(a.c,tc).y-posAt(b.c,tc).y);if(!L.length)return;const lo=posAt(L[0].c,tc),hi=posAt(L[L.length-1].c,tc),m=L.length>1&&Math.abs(hi.x-lo.x)>.3?(hi.y-lo.y)/(hi.x-lo.x):.54,CK=mkCheck(F,W);
  L.forEach((q,i)=>{const c=q.c,p=posAt(c,tc),x0=p.x-(p.y-.12)/m,d=Math.abs(p.x-x0)/1.5,s0=c.P.slice(),q0=c.Q.slice(),y0=c.Y.slice();let ok=false;const sx=Math.sign(m),D=[];for(const g of[1.3,1.9,2.6,.95])for(const dz of[1.3,.6,1.9,2.6,3.4])D.push([x0-sx*g,p.z+dz]);
   for(const [x1,z1] of D){if(!W.free(x1,z1,.55,E.riders)||z1>ST.lane+.6)continue;c.P=s0.slice();c.Q=q0.slice();c.Y=y0.slice();const t0=tc+.3+i*.9,t1=t0+d,xe=x0-sx*.95,d1=.5,d2=Math.hypot(x1-xe,z1-p.z)/2.2;
    holdP(c,t0);c.P.push({t:t1,x:x0,z:p.z,y:.12},{t:t1+d1,x:xe,z:p.z,y:0},{t:t1+d1+d2,x:x1,z:z1,y:0,ez:1});c.off=1;c.offT=t1+.1;c.engs=[[t1-.3,t1+d1+.35,[E]]];pose(c,tc+.2,"laugh");pose(c,t1-.05,"walk");pose(c,t1+d1+d2,"cheer");face(c,t1-.1,Math.atan2(-sx,0),.25);if(d2>.2)face(c,t1+d1,Math.atan2(x1-xe,z1-p.z),.2);face(c,t1+d1+d2,0,.3);
    let bad=false;for(let t=t1+.15;t<t1+d1+d2+.9&&!bad;t+=.07)bad=CK.clash(c,t,CK.at(c,t),E,1,.12);if(!bad){ok=true;break}}
   if(ok)return;
   // (no room to step off: down to its foot, one behind the other)
   c.P=s0.slice();c.Q=q0.slice();c.Y=y0.slice();c.off=0;c.offT=0;c.engs=null;const k=i*1.45,xx=x0+sx*(.25+k),dd=Math.abs(p.x-xx)/1.5;if(k<4&&(p.x-xx)*sx>.2){holdP(c,tc+.35);c.P.push({t:tc+.35+dd,x:xx,z:p.z,y:.12+(.25+k)*Math.abs(m)});pose(c,tc+.2,"laugh")}})});
 if(win){okAll(tc,.7);if(mode==="luck")F.pop(tH+.1,"اشتغلت؟!",{a:"head",c:hc,dy:.9},"#ffd23a");
  W.A.filter(A=>A.per||A.ani).forEach((A,i)=>{const c=F.cueOf(A);if(A.sup&&!A.at&&!off0(A)||A.sup&&A.sup.k==="escalator"&&c.off)return;pose(c,tc+.15+i*.12,A.per?okSt(A):cur0(A)==="eat"?"eat":(A.st0==="angry"||A.st0==="run"?(i%2?"sit":"happy"):cur0(A)));if(A.per&&A.st0==="stuck")state(c,tc,"stand",.6)});
  F.addFx("sparkle",tc,tc+1.2,{a:"world",p:fC},{s:1.6});F.addFx(W.env.indoor||W.spec.time!=="night"?"confetti":"fireworks",tc+.3,tc+6,{a:"world",p:[fp.x,4.6,fp.z]},{s:1});F.addFx("burst",tc,tc+.7,{a:"world",p:fC},{col:0x3ddc84,s:1.2});
  if(!turnUs(tH,.42,"cheer"))pose(hc,tH+.1,"cheer");F.snd(tc,"win");m=0}
 else if(oc==="backfire"){const hp=posAt(hc,tc);
  things.forEach(A=>{const s=badSt(A);if(s!==cur(A)&&A===f)state(F.cueOf(A),tc,s,.7)});
  F.addFx(/spill|leak|flood/.test(f.st0)?"splash1":/burn|smok|hot/.test(f.st0)?"puff1":/off|elec|broken/.test(f.st0)?"zap1":"debris",tc,tc+1.5,{a:"world",p:[hp.x,1.2,hp.z]},{s:1,col:0x3a3a3a});
  if(!turnUs(tc-.02,.36,"sitf")){pose(hc,tc,"oops");const Q0=hc.Q.slice(),CK=mkCheck(F,W);pose(hc,tc+.45,"sitf");for(const q of[tc+.6,tc+.8,tc+1.2])if(hc.Q!==Q0&&CK.clash(hc,q,CK.at(hc,q),null,1)){hc.Q=Q0;break}}F.addFx("stars",tc+.5,tc+6,{a:"head",c:hc},{s:1});F.addFx("gloom",tc+.9,tc+6,{a:"head",c:hc,dy:1.9},{s:.9});
  if(held){ik(held,tc+.1,{m:"drop",from:null,to:[hp.x+.9,0,hp.z+.4],t1:tc+.6});held=null}
  W.A.filter(A=>A.per&&(!A.sup||A.at||off0(A))&&!(/^(sit|sitf|faint|sleep)$/.test(A.st0)&&!off0(A))).forEach((A,i)=>pose(F.cueOf(A),tc+.25+i*.12,"laugh"));F.snd(tc,"boom");F.snd(tc+.6,"fail");m=12}
 else{things.forEach((A,i)=>{const s=badSt(A);if(s!==cur(A))state(F.cueOf(A),tc+(A===f?0:.2+i*.1),s,.7)});
  nature(badSt(f)).forEach(([k,d,o])=>F.addFx(k,tc,tc+d,{a:"world",p:fC},Object.assign({s:1.3},o||{})));
  W.A.filter(A=>A.per&&(!A.sup||A.at||off0(A))&&!(/^(sit|sitf|faint|sleep)$/.test(A.st0)&&!off0(A))).forEach((A,i)=>{pose(F.cueOf(A),tc+.2+i*.12,i%3===1?"film":"panic")});if(mode==="fake"){const w=WHYBAD.find(q=>q[0].test(lop.k)&&(!q[2]||lop.it&&q[2].test(lop.it.label||"")));F.pop(tc+.02,w?w[1]:"رجعت أخس!",{a:"world",p:[fC[0],fC[1]+1.3,fC[2]]},"#ff4b5c");if(!turnUs(tH,.4,"cheer"))pose(hc,tH+.1,"cheer");down(tc+.12)}
  else if(!turnUs(tH,.4,"oops"))down(tH);else down(tH+.42);F.snd(tc,"boom");F.snd(tc+.7,"fail");m=12}
 // (whoever came to help turns to us too, a little towards him: no backs in the last picture)
 if(help)W.A.filter(A=>A.help&&A.per&&!A.sup).forEach((A,i)=>{const c=F.cueOf(A),h=stepAt(c.Q,tc+.9),p=posAt(c,tc+.7);if(!h||/^(sit|sitf|sleep|faint)$/.test(h.v))return;turnUs(tc+.62+i*.12,.45,h.v,c,toUs+cl((posAt(hc,tc).x-p.x)*.12,-.55,.55))});
 // things riding on something that changed go up or down with it; tape and covers on a failed fix fall off
 W.A.filter(A=>A.sup&&(!A.at||A.sup.I.R.floorY)&&!A.under&&!(A.per&&F.cueOf(A).off)).forEach(A=>{const S=A.sup,c=F.cueOf(A),ns=win?okSt(S):badSt(S);if(ns===S.st0||!things.includes(S))return;const y1=rideH(W,A,ns),q=lastP(c);holdP(c,tc);c.P.push({t:tc+(A.at?.9:.7),x:q.x,z:q.z,y:y1,ez:1})});
 if(!win&&(F.patches||[]).length){F.patchEnd=tc;F.patches.filter(p=>!p.keep).forEach(p=>F.addFx("puff1",tc,tc+1.6,{a:"world",p:p.p},{col:0xd9d2c0,s:.6}))}
 if(!win)(F.ropes||[]).forEach(r=>{if(r.keep&&r.t1>tc&&r.t0<tc){r.snap=tc-.02;F.addFx("spark1",tc,tc+.7,{a:"world",p:r.mid||fC},{s:.5});F.pop(tc+.05,"طقققق!",{a:"world",p:r.mid||fC},"#ff8a1e")}});
 // (a dark place lights up when it comes right, and goes dark again if it does not hold)
 if(W.dark){const lit=q=>F.dim.push([q,1],[q+.06,.35],[q+.16,.8],[q+.4,0]);if(win)lit(tc);else if(mode==="fake"){lit(tf);F.dim.push([tc,0],[tc+.05,.8],[tc+.12,.3],[tc+.2,1])}}
 F.meter.push([tc,m]);F.hit=tc;
 /* 5) the ending: everyone, the verdict stamped on it */
 const te=tX,hp2=posAt(hc,te),endPts=castPts(W,[[hp2.x,0,hp2.z],[hp2.x,3.4,hp2.z]]),fe=fitD(endPts,yaw0,18,34);
 let ea,eb;const byAll=()=>{const g=groupShot(F,W,hc,te+.6,endPts,yaw0,13,1,34),d=Math.hypot(g.s.e[0]-g.s.l[0],g.s.e[1]-g.s.l[1],g.s.e[2]-g.s.l[2]),l=[g.g.c[0],g.g.c[1]*.75,g.g.c[2]];ea=aim(l,g.y-3,g.pt,d*.97,g.s.f);eb=aim(l,g.y+3,g.pt+4,d*1.12,g.s.f)};
 if(help)byAll();else{ea=goodShot(W,[fe.c[0],fe.c[1]*.6,fe.c[2]],yaw0-4,16,fe.d*1.04,34,own);eb=goodShot(W,[fe.c[0],fe.c[1]*.6,fe.c[2]],yaw0+4,22,fe.d*1.17,34,own);
  // (it had to go up high to see him: then from wherever they are all in plain sight, lower down)
  if([ea,eb].some(q=>(q.e[1]-q.l[1])/Math.hypot(q.e[0]-q.l[0],q.e[1]-q.l[1],q.e[2]-q.l[2])>.5))byAll()}
 // (everybody is in it, and nobody hides him)
 F.shots.push({t0:te,t1:1e9,a:dwn(ea,.2),b:dwn(eb,.2),len:3.6,full:1,who:[H],co:W.A.filter(A=>A.per||A.ani||A===f||A.help)});
 // (a step back that takes less than a moment is not a shot of its own: the next one, which is his too, starts with it)
 for(let i=F.shots.length-2;i>0;i--){const s=F.shots[i],n=F.shots[i+1];if(s.back&&s.t1-s.t0<1.25&&(n.who||[]).includes(H)){n.t0=s.t0;F.shots.splice(i,1)}}
 F.stamp={t:Math.max(tc+.7,tH+.35),txt:OUT[oc][0],col:OUT[oc][1],bg:OUT[oc][2]};
 const ender=ppl.find(A=>!A.sup&&!/^(faint|sleep)$/.test(A.st0));if(ender)F.bub(te+.3,te+2.4,ender,SAY[oc][(h0>>>3)%SAY[oc].length]);
 F.dur=te+3.6;F.acted=Math.max(tc,tH)+1.2;F.mode=mode;F.oc=oc;F.ops=ops;W.FLAT=CW.FLAT;
 Object.values(IT).forEach(x=>{const L=x.keys;for(let i=0;i<L.length;i++){const k=L[i];if(k.m!=="at"||!k.p)continue;
   // (what lies under it stays under it; out of the sand, the plank lies on the ground)
   if(k.rel==="under"){if(k.y0){const c=F.cueOf(k.T),sk=c&&c.S.find(z=>z.t>k.t+.05&&z.v!=="stuck");if(sk&&!(L[i+1]&&L[i+1].t<sk.t))L.splice(i+1,0,Object.assign({},k,{t:sk.t,p:[k.p[0],k.p[1]-k.y0,k.p[2]],y0:0,tilt:null,d:.5,h:0}))}continue}
   const nx=L[i+1]?L[i+1].t:1e9,n=k.n||[0,0,1],nl=Math.hypot(n[0],n[2])||1;
   const o0=k.on||k.pr?0:.25,q=[k.p[0]+n[0]/nl*o0,k.p[1]+(k.on?.35:0),k.p[2]+n[2]/nl*o0];
   for(const c of F.cues){if(c.A.per||W.FLAT.test(c.A.k))continue;const sk=c.S.find(z=>z.t>k.t+.05&&z.t<nx);if(!sk)continue;/* (on the roof of a car it goes where the roof goes) */if(k.rs&&c.A===k.T&&/^(bus|sedan|taxi|pickup|truck|jeep|tent)$/.test(c.A.k)&&!/exploded|burned|crushed|collapsed/.test(sk.v))continue;const p=posAt(c,sk.t+.6),a=yawAt(c,sk.t+.6);
    const sl=W.stateSl(c.A,sk.v).concat(sk.md>0&&c.S.indexOf(sk)>0?W.morphSl(c.A,c.S[c.S.indexOf(sk)-1].v,sk.v):[]).filter(Boolean).map(b=>W.obbR(b,p.x,p.z,a,0,p.y||0));
    // (or what it stood on is not there any more: a table set back on its legs)
    const gone=k.rs&&c.A===k.T&&(()=>{let y=-1;for(const o of W.stateSl(c.A,sk.v)){if(!o)continue;const b=W.obbR(o,p.x,p.z,a,0,p.y||0);if(W.cdist(b,q[0],q[2])<.12)y=Math.max(y,b.y1)}return Math.abs(y-k.p[1])>.2})();
    if(gone||sl.some(o=>q[1]>o.y0-.1&&q[1]<o.y1+.1&&W.cdist(o,q[0],q[2])<.2)){const up=k.rs&&k.up&&c.A===k.T&&!c.skin&&!/exploded|melted|broken|burned|crushed|collapsed/.test(sk.v)&&nx>sk.t+2?((u)=>{/* (not where something else stands) */const Q=u&&W.A.find(Q=>Q!==c.A&&Q.sup===c.A&&!Q.per&&W.box(Q).y1>u.y+.1&&W.cdist(W.box(Q),u.x,u.z)<.3);return Q?null:u})(reseat(W,c.A,sk.v,p,a)):null;if(up){L.splice(i+1,0,Object.assign({},k,{t:sk.t+.12,p:[up.x,up.y,up.z],d:.8,h:1.1,up:0}));break}L.splice(i+1,0,{t:sk.t,m:"poof"});F.addFx("puff1",sk.t,sk.t+.9,{a:"world",p:q},{col:0xffffff,s:.5,d:.8});break}}}});
  // while he comes down from the ladder the picture before goes on (he up there, or whoever watches him): the next one begins when his feet are on the ground
 if(W.hero){const L=hc.P,S=F.shots.slice().sort((a,b)=>a.t0-b.t0);for(let i=1;i<L.length;i++){const p=L[i-1],q=L[i];if(!((p.y||0)>.6&&(q.y||0)<.1&&q.t-p.t<1.4))continue;
  S.forEach((s,j)=>{const b=S[j-1];if(b&&s.t0>p.t-.12&&s.t0<q.t&&s.t1-q.t>.9&&!b.place&&Math.abs(b.t1-s.t0)<.06){b.t1=q.t;s.t0=q.t}})}}
 return legalize(F,W)}
/* before the film: is there anything in his plan that it would not know how to show? {miss: the words, n: how many steps it reads, cast} */
function unread(sc,text,props,spec){const sp=spec&&spec.objects?spec:SSPEC.forScenario(sc),fam=k=>SSPEC.FAMOF[k],W={A:sp.objects.map((o,i)=>({i,k:o.k,fam:fam(o.k),per:fam(o.k)==="person",ani:fam(o.k)==="animal",st0:o.st,riders:[],o})),spec:sp,hero:null,env:{indoor:!/^(street|desert|park|beach|farm|parking)$/.test(sp.place)}};W.focus=W.A[sp.focus|0]||W.A[0];
 const R=readPlan({text,props},W,props);return{miss:R.miss||[],n:R.filter(o=>!o.un).length,cast:[...new Set(sp.objects.map(o=>o.k+(o.st&&/^[a-z]+$/.test(o.st)&&!/^(idle|stand)$/.test(o.st)?":"+o.st:"")))]}}
return{unread,TF0,tfAt,tfSl,wheelOf,state,intro,fix,readPlan,legalize,mkCheck,FALL,VB,FX2,SAY,OUT,cue,posAt,yawAt,stepAt,walks,gait,trot,aim,fitD,blocked,goodShot,nature,hsh,
 // (what cine3d-help.js builds with)
 K:{face,gaze,pose,state,walk,hop,holdP,lastP,turnWay,actShot,faceShot,pts3,grpPts,grpC,faceY,castPts,angL,ease,cl,lerp,FW,bodySl}}})();
