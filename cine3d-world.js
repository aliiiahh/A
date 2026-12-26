"use strict";
/* ===== CINE3D · THE WORLD =====
   A SceneSpec (scenespec.js) becomes real 3D actors (models3d*.js) standing in a real set (env3d.js), laid out so that
   NOTHING stands inside anything else:
   - every actor's footprint is MEASURED on its real model, in every pose or state it will take in the round
     (a fainted man lying on the floor is 3.6 long, a sofa's legs stick out, a moving car sways ±1.4);
   - footprints are oriented boxes; a solver pushes overlapping ones apart (people give way first, the disaster never moves);
   - whatever sits ON something rides on it (the guest on the dallah, the toy in the rice tray) at the real height of its surface;
   - a walk grid + A* gives the hero paths around everything, and free spots to stand in front of whatever he works on.
   Coordinates: floor y=0, the camera looks from +z. The cast stands in x -9.6..9.6, z -4.4..1.85; the lane z≈2.75 in front stays
   free for walking; env3d keeps its dressing behind (z<-4.5) or outside (|x|>10). */
const CW=(()=>{
let T=null;
const ST={x0:-9.6,x1:9.6,z0:-4.4,z1:1.85,lane:2.8,ox:2.1,kx:1.05,kz:.9,oz:-.5,r:.86};
const SEAT=/^(sofa|chair|bed|cushion)$/,CLIMB=/^(ladder|crate|box|table|desk|round_table|chair|barrel|rock|tire|plank|bed|sofa|toolbox|cart|dune|podium|bus_stop)$/,FLAT=/^(carpet|puddle|manhole|pool|sea|hole)$/;
/* states that move the model inside its spot (models3d upd): the footprint grows by that much */
const SWAY={moving:[.4,.06],flying:[1.35,.45],shaking:[.08,.03],spinning:[.12,.12],floating:[.06,.06]};
/* what each state turns into when the plan worked / failed, and what it was a moment BEFORE the disaster */
const RES={ok:{stuck:"idle",flat:"idle",fallen:"idle",spill:"idle",broken:"idle",burning:"idle",smoking:"idle",leaking:"idle",flooded:"idle",frozen:"idle",floating:"idle",flying:"idle",shaking:"idle",spinning:"idle",moving:"idle",dirty:"idle",torn:"idle",ringing:"idle",empty:"idle",hot:"idle",off:"on",jammed:"on",exploded:"idle",melted:"idle",open:"idle",
  cry:"laugh",panic:"clap",angry:"clap",shocked:"laugh",hide:"wave",sweat:"laugh",stuck:"cheer",shiver:"laugh",cough:"laugh",faint:"sitf",point:"clap",run:"wave",sleep:"sleep",film:"clap",phone:"wave",stand:"clap",walk:"wave",sit:"clap",eat:"laugh",carry:"wave",dance:"dance",laugh:"cheer",wave:"cheer",clap:"cheer"},
 bad:{stuck:"stuck",flat:"smoking",fallen:"broken",spill:"flooded",broken:"burning",burning:"burning",smoking:"burning",leaking:"flooded",flooded:"flooded",frozen:"broken",floating:"flying",shaking:"broken",spinning:"smoking",moving:"smoking",ringing:"broken",jammed:"smoking",off:"broken",hot:"burning",idle:"smoking",on:"broken",open:"broken",empty:"empty",dirty:"dirty",torn:"torn",exploded:"exploded",melted:"melted",flying:"flying",
  stand:"panic",walk:"panic",sit:"shocked",laugh:"shocked",clap:"panic",wave:"panic",point:"panic",phone:"film",eat:"cough",carry:"panic",dance:"shocked",cry:"cry",panic:"panic",angry:"angry",shocked:"panic",hide:"hide",sweat:"panic",stuck:"stuck",shiver:"shiver",cough:"cough",faint:"faint",run:"panic",sleep:"shocked",film:"film"},
 calm:{stuck:"idle",flat:"idle",fallen:"idle",spill:"idle",broken:"idle",burning:"idle",smoking:"idle",leaking:"idle",flooded:"idle",frozen:"idle",floating:"idle",flying:"idle",shaking:"idle",spinning:"idle",moving:"idle",dirty:"idle",torn:"idle",ringing:"idle",empty:"idle",hot:"idle",off:"on",jammed:"on",exploded:"idle",melted:"idle",open:"idle",
  cry:"stand",panic:"stand",angry:"stand",shocked:"stand",hide:"stand",sweat:"stand",stuck:"stand",shiver:"stand",cough:"stand",faint:"stand",point:"stand",run:"stand",film:"phone",walk:"stand",dance:"stand",laugh:"stand",clap:"stand"}};
/* upright poses a bystander may take in a round (their footprints are measured together; lying down only if the scene says so) */
const UPR=["stand","panic","cheer","clap","shocked","laugh","cry","point","film","angry","wave","phone"];
// what anybody else may do in a film (reactions, the beats of the disaster)
const POSES=["walk","hop","sweat","cough","shout","kick","hammer","hide"];
const LYING=/^(faint|sleep)$/;
let PB=new Map();
// moments a moving pose/state is measured at: irregular, so no cycle (a flailing arm, a gallop) is caught at the same phase every time
const TS=[0,.07,.15,.26,.38,.47,.59,.71,.83,.97,1.13,1.31,1.52,1.77],TS2=[.04,.19,.33,.52,.71,.93],TS3=[0,.11,.23,.37,.52,.68,.85,1.04,1.3,1.6,1.95,2.4,2.9,3.5,4.2,5,5.9,6.9,8,9.2];
const BK=Array.from({length:24},(_,i)=>(i+1)/24);
// poses with a sharp stroke (a hammer comes down through level in a twentieth of a second): every phase of one stroke, densely
const STROKE={hit:1/1.9,hammer:1/3.6,kick:1/1.4,dig:1/2.2},TSP=p=>STROKE[p]?TS.concat(Array.from({length:48},(_,i)=>i*STROKE[p]/48)):TS,
 TSB=(a,b)=>STROKE[a]||STROKE[b]?Array.from({length:16},(_,i)=>i*(STROKE[a]||STROKE[b])/16).concat(TS2):TS2;
const TS4=Array.from({length:110},(_,i)=>i*.4813+(i%3)*.071);
const vis=(o,stop)=>{for(let q=o;q&&q!==stop;q=q.parent)if(q.visible===false)return false;return true};
/* what an actor is made of, as boxes: f(matrix, [x0,x1,y0,y1,z0,z1]). A person is a short list of boxes on his joints and round his cloth
   (people3d), anything else the box of each of its parts (a baked mesh remembers them) */
function eachBox(I,f){const g=I.g,take=root=>root.traverse(o=>{if(!o.isMesh||!o.geometry||!vis(o,g)||o.userData.nb)return;const ge=o.geometry;if(ge.userData.pb){for(const q of ge.userData.pb)f(o.matrixWorld,q);return}let q=ge.userData.bx;
  if(!q){if(!ge.boundingBox)ge.computeBoundingBox();const b=ge.boundingBox;q=[b.min.x,b.max.x,b.min.y,b.max.y,b.min.z,b.max.z];ge.userData.bx=q}if(isFinite(q[0]))f(o.matrixWorld,q)});
 g.updateMatrixWorld(true);if(I.R&&I.R.px)PPL.boxes(I.R,f);else take(I.model);if(I.st==="frozen"&&I.layer)take(I.layer)}
/* its box in a frame that has the wrapper's position and turn removed but keeps its scale (so it is in world units) */
function boxOf(I){if(!T)T=MD3.T;const g=I.g,b=new T.Box3(),M=new T.Matrix4(),v=new T.Vector3(),F=new T.Matrix4().makeRotationY(g.rotation.y).setPosition(g.position).invert();
 eachBox(I,(m,q)=>{M.multiplyMatrices(F,m);for(let i=0;i<8;i++)b.expandByPoint(v.set(q[i&1],q[i&2?3:2],q[i&4?5:4]).applyMatrix4(M))});
 if(b.isEmpty())b.set(new T.Vector3(-.4,0,-.4),new T.Vector3(.4,1,.4));return b}
const lb=b=>({x0:b.min.x,x1:b.max.x,z0:b.min.z,z1:b.max.z,y0:b.min.y,y1:b.max.y});
/* footprints are measured in three height bands (feet/legs, body/hands, raised arms/heads/tops): a person's raised arms never
   block a low sofa next to them, but a table top at hand height does */
// (the first is for what hangs below the wrapper: the shins of somebody sitting on something)
const BANDS=[-9,0,.5,1,1.5,2,2.5,3,3.5,4,99],NB=BANDS.length-1;
function slabsOf(I){if(!T)T=MD3.T;const g=I.g,M=new T.Matrix4(),v=new T.Vector3(),P=[];
 const F=new T.Matrix4().makeRotationY(g.rotation.y).setPosition(g.position).invert(),S=new Array(NB).fill(null);
 const add=(k,x,y,z)=>{const s=S[k];if(!s)S[k]={x0:x,x1:x,z0:z,z1:z,y0:y,y1:y};else{if(x<s.x0)s.x0=x;if(x>s.x1)s.x1=x;if(z<s.z0)s.z0=z;if(z>s.z1)s.z1=z;if(y<s.y0)s.y0=y;if(y>s.y1)s.y1=y}};
 // each mesh's box, turned as it really is, cut exactly by each band (its corners inside the band + where its edges cross the band's planes);
 // a mere sliver (under 5 cm) of a mesh in a band does not count, unless the whole mesh is that thin
 eachBox(I,(m,bb)=>{M.multiplyMatrices(F,m);let my0=1e9,my1=-1e9;for(let i=0;i<8;i++){v.set(bb[i&1],bb[i&2?3:2],bb[i&4?5:4]).applyMatrix4(M);P[i]=[v.x,v.y,v.z];my0=Math.min(my0,v.y);my1=Math.max(my1,v.y)}
  const thin=my1-my0<.05;
  for(let k=0;k<NB;k++){const y0=BANDS[k],y1=BANDS[k+1],ov=Math.min(my1,y1)-Math.max(my0,y0);if(thin?!((my0+my1)/2>=y0&&(my0+my1)/2<y1):ov<.05)continue;
   for(let i=0;i<8;i++){const q=P[i];if(q[1]>=y0&&q[1]<=y1)add(k,q[0],q[1],q[2])}
   for(let i=0;i<8;i++)for(const bit of[1,2,4]){if(i&bit)continue;const a=P[i],b=P[i|bit];for(const yy of[y0,y1]){if((a[1]-yy)*(b[1]-yy)<0){const u=(yy-a[1])/(b[1]-a[1]);add(k,a[0]+(b[0]-a[0])*u,yy,a[2]+(b[2]-a[2])*u)}}}
   if(thin){const s=S[k];if(s){s.y1=Math.max(s.y1,s.y0+.05)}}}});
 if(S.every(q=>!q))S[1]={x0:-.4,x1:.4,z0:-.4,z1:.4,y0:0,y1:.5};return S}
const uniS=(a,b)=>a?a.map((s,k)=>s&&b[k]?uni(s,b[k]):s||(b[k]&&Object.assign({},b[k]))):b.map(s=>s&&Object.assign({},s));
const uni=(a,b)=>a?{x0:Math.min(a.x0,b.x0),x1:Math.max(a.x1,b.x1),z0:Math.min(a.z0,b.z0),z1:Math.max(a.z1,b.z1),y0:Math.min(a.y0,b.y0),y1:Math.max(a.y1,b.y1)}:b;
/* a person's box while holding a pose (the real rig, posed without blending) */
/* (someone sitting on something: how high it is decides where his feet are) */
const sitH=(I,p)=>p==="sit"?Math.round((I.R.seat||0)*20)/20:/(^|>)sit(>|$)/.test(p)?Math.round((I.R.seat||0)*5)/5:0,
 pkey=(I,p)=>I.R.mk+"|"+(I.g.scale.x*I.bs).toFixed(2)+"|"+sitH(I,p)+"|"+p,
 meas=(I,p,f)=>{const R=I.R,g=I.g,y=g.rotation.y,x0=g.position.x,y0=g.position.y,z0=g.position.z,s=[R._ps,R._lp,R._bf,R._bt,R._bfs,R.G,R.G2,R.seat];R.seat=sitH(I,p);g.rotation.y=0;g.position.set(0,0,0);R.G=R.G2=null;PPL.meas=1;
  try{return f(R)}finally{PPL.meas=0;[R._ps,R._lp,R._bf,R._bt,R._bfs,R.G,R.G2,R.seat]=s;g.rotation.y=y;g.position.set(x0,y0,z0)}};
function poseBox(I,p){const k=pkey(I,p);if(PB.has(k))return PB.get(k);return meas(I,p,R=>{let all=null,sl=null;
 // a pose moves: measure it over its whole cycle
 for(const tt of TSP(p)){R._ps=p;R._bf=null;PPL.pose(R,p,tt,0);all=uni(all,lb(boxOf(I)));sl=uniS(sl,slabsOf(I))}
 const b={all,sl};PB.set(k,b);return b})}
/* where a person's face is in a pose (the middle of the head on the real rig, over the pose's whole cycle, in his own frame) */
const HY=new Map();
function headP(I,p){const k=pkey(I,p);if(HY.has(k))return HY.get(k);const y=meas(I,p,R=>{const s=[0,0,0];let n=0;const v=new T.Vector3();for(const tt of TSP(p)){R._ps=p;R._bf=null;PPL.pose(R,p,tt,0);I.g.updateMatrixWorld(true);v.set(0,.5,0);R.head.localToWorld(v);s[0]+=v.x;s[1]+=v.y;s[2]+=v.z;n++}return s.map(q=>q/n)});HY.set(k,y);return y}
const headY=(I,p)=>headP(I,p)[1];
/* the rig on its way from pose a to pose b: everywhere its arms, legs and props pass through during the .32 s blend (one envelope) */
function blendSl(I,a,b){const key=pkey(I,a+">"+b);if(PB.has(key))return PB.get(key);return meas(I,a+">"+b,R=>{let sl=null;
 // (densely: a hand crosses a half-metre band in a few hundredths of a second of the blend)
 const TB=TSB(a,b),SN=TB.map(tt=>{R._ps=a;R._bf=null;PPL.pose(R,a,tt,0);return R._lp});
 for(const k of BK)for(let i=0;i<TB.length;i++){const tt=TB[i];R._ps=b;R._bf=k<1?SN[i]:null;R._bfs=a;R._bt=tt-k*.32;PPL.pose(R,b,tt,0);sl=uniS(sl,slabsOf(I))}
 PB.set(key,sl);return sl})}
/* a thing on its way from state s0 to s1: the film glides its model between the two (a cupboard falling sweeps an arc) */
function morphSl(A,s0,s1){const I=A.I,m=I.model,key=s0+">"+s1;A.mc=A.mc||new Map();if(A.mc.has(key))return A.mc.get(key);
 const y=I.g.rotation.y,pos=I.g.position.clone(),c=I.ctx,keep=I.st,t0=I.t0;I.g.rotation.y=0;I.g.position.set(0,0,0);I.ctx=Object.assign({},c,{fx:null});
 I.set(s0);const p0=m.position.clone(),q0=m.quaternion.clone(),k0=m.scale.clone();I.set(s1);const p1=m.position.clone(),q1=m.quaternion.clone(),k1=m.scale.clone();let sl=null;
 for(const f of[.2,.4,.6,.8]){const e=1-Math.pow(1-f,3);m.position.lerpVectors(p0,p1,e);m.quaternion.slerpQuaternions(q0,q1,e);m.scale.lerpVectors(k0,k1,e);if(MD3.ground)MD3.ground(I);sl=uniS(sl,slabsOf(I))}
 I.ctx=c;I.set(keep);I.t0=t0;I.g.rotation.y=y;I.g.position.copy(pos);A.mc.set(key,sl);return sl}
/* an object's box in a state (measured with no effects running) */
function stateBox(I,st){const y=I.g.rotation.y,c=I.ctx,pos=I.g.position.clone(),mood=I.mood,ani=I.fam==="animal";I.mood=null;if(ani){I.R.meas=1;I.R.G=null}I.g.rotation.y=0;I.g.position.set(0,0,0);I.ctx=Object.assign({},c,{fx:null});I.set(st);
 // states that move on their own (spin, shake, a growing puddle...) are measured over a few moments
 // (a thing that flies, floats, spins or roams follows several cycles at once: its pattern does not repeat for a long time, so it is
 //  measured across the longest film there is)
 const an=I.anim||{},roam=an.fly||an.float||an.move||an.spinY;
 let b=null,sl=null;for(const tt of roam?TS4:TS3){if(tt||I.R&&I.R.pop)MD3.upd(I,I.t0+tt);b=uni(b,lb(boxOf(I)));sl=uniS(sl,slabsOf(I));
  // (a thing that spins on the spot sweeps a full circle: its farthest corner, all the way round)
  if(an.spinY&&!tt){const q=sl.map(s=>s&&Math.max(Math.hypot(s.x0,s.z0),Math.hypot(s.x1,s.z0),Math.hypot(s.x0,s.z1),Math.hypot(s.x1,s.z1)));sl=sl.map((s,k)=>s&&Object.assign({},s,{x0:-q[k],x1:q[k],z0:-q[k],z1:q[k]}));const r=Math.max(...q.filter(Boolean));b=Object.assign({},b,{x0:-r,x1:r,z0:-r,z1:r})}}
 I.ctx=c;I.mood=mood;I.g.rotation.y=y;I.g.position.copy(pos);if(ani)I.R.meas=0;
 return{all:b,sl}}
/* ---- oriented boxes in the floor plane ---- */
// local x axis in the world = (cos a, -sin a), local z axis = (sin a, cos a)  (three.js rotation about y)
function obbR(b,x,z,a,pad,y){const c=Math.cos(a),s=Math.sin(a),cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;pad=pad||0;
 return{x:x+cx*c+cz*s,z:z-cx*s+cz*c,hx:(b.x1-b.x0)/2+pad,hz:(b.z1-b.z0)/2+pad,c,s,y0:y+b.y0,y1:y+b.y1}}
const obb=(A,x,z,a,pad)=>obbR(A.fp,x,z,a,pad,A.y||0);
const box=(A,pad)=>obb(A,A.x,A.z,A.yaw,pad);
/* an actor's slabs where it stands now (or at x,z,a) */
const slabs=(A,pad,x,z,a)=>A.sl.map((b,k)=>b?Object.assign(obbR(b,x==null?A.x:x,z==null?A.z:z,a==null?A.yaw:a,pad,A.y||0),{k}):null).filter(Boolean);
/* the body box (feet + body bands): where hands meet and feet stand */
const body=(A,pad)=>{let b=null;A.sl.forEach((q,k)=>{if(q&&BANDS[k]<2)b=uni(b,q)});return obbR(b||A.fp,A.x,A.z,A.yaw,pad,A.y||0)};
/* separating axis test: how far B must move (along n) to stop overlapping A; null if apart */
function sep(A,B){const ax=[[A.c,-A.s],[A.s,A.c],[B.c,-B.s],[B.s,B.c]],dx=B.x-A.x,dz=B.z-A.z;let best=1e9,n=null;
 for(const v of ax){const rA=A.hx*Math.abs(A.c*v[0]-A.s*v[1])+A.hz*Math.abs(A.s*v[0]+A.c*v[1]),rB=B.hx*Math.abs(B.c*v[0]-B.s*v[1])+B.hz*Math.abs(B.s*v[0]+B.c*v[1]),d=dx*v[0]+dz*v[1],o=rA+rB-Math.abs(d);
  if(o<=0)return null;if(o<best){best=o;n=d<0?[-v[0],-v[1]]:[v[0],v[1]]}}
 return{o:best,nx:n[0],nz:n[1]}}
/* the deepest overlap between two actors, band by band (bands overlap only where their heights do) */
function sepA(A,B,ga,gb,SA,SB){let m=null;SA=SA||slabs(A,ga);SB=SB||slabs(B,gb);for(const a of SA)for(const b of SB){if(a.y1<=b.y0+.02||b.y1<=a.y0+.02)continue;const s=sep(a,b);if(s&&(!m||s.o>m.o))m=s}return m}
/* is a circle (x,z,r) inside a box? (distance from the circle centre to the box) */
function cdist(B,x,z){const dx=x-B.x,dz=z-B.z,u=dx*B.c-dz*B.s,v=dx*B.s+dz*B.c,qx=Math.max(Math.abs(u)-B.hx,0),qz=Math.max(Math.abs(v)-B.hz,0);return Math.hypot(qx,qz)-(Math.abs(u)<=B.hx&&Math.abs(v)<=B.hz?Math.min(B.hx-Math.abs(u),B.hz-Math.abs(v)):0)}
/* half extent of a box along a direction */
const ext=(B,dx,dz)=>B.hx*Math.abs(B.c*dx-B.s*dz)+B.hz*Math.abs(B.s*dx+B.c*dz);
/* ---- the surface height of an actor under a point (ray straight down onto its real meshes) ---- */
const RC={r:null,o:null,d:null};
function topAt(A,x,z){if(!RC.r){RC.r=new T.Raycaster();RC.o=new T.Vector3();RC.d=new T.Vector3(0,-1,0)}A.I.g.updateMatrixWorld(true);let y=-1;
 for(const [ox,oz] of [[0,0],[.18,0],[-.18,0],[0,.15],[0,-.15]]){RC.o.set(x+ox,30,z+oz);RC.r.set(RC.o,RC.d);const h=RC.r.intersectObject(A.I.model,true).find(q=>q.object.isMesh&&vis(q.object,A.I.g));if(h&&h.point.y>y)y=h.point.y}
 return y<0?A.y+A.fp.y1:y}
/* where something small (hw: half its width; it stands facing us) can be set down on top of A: the place on its real surface that holds it best
   (under its middle, or on both sides of it like the rim of a can), near the middle and to the front, with nothing of anybody else's there.
   null: too high for a man to reach, or nowhere for it to stand */
function restOn(W,A,hw,maxY){const B=box(A),g=.08,hx=ext(B,1,0)+.1,hz=ext(B,0,1)+.1,nu=Math.max(5,Math.ceil(hx*2/g)+1),nv=Math.max(5,Math.ceil(hz*2/g)+1),k=Math.round(hw/g),F=PATCH.field(PATCH.tris(A),[B.x,0,B.z],[1,0,0],[0,0,1],[0,1,0],nu,nv,g,g);
 const at=(i,j)=>i<0||j<0||i>=nu||j>=nv?-1e9:F[j*nu+i],O=[];for(const C of W.A)if(C!==A&&!FLAT.test(C.k))O.push(...slabs(C));let best=null,bc=1e9;
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){let hi=-1e9;for(let b=-1;b<2;b++)for(let a=-k;a<=k;a++)hi=Math.max(hi,at(i+a,j+b));if(hi<-1e8||hi>maxY)continue;
  let L=0,R=0,n=0;for(let b=-1;b<2;b++)for(let a=-k;a<=k;a++)if(at(i+a,j+b)>hi-.05){n++;if(a<=0)L=1;if(a>=0)R=1}if(!L||!R)continue;
  const x=B.x+(i-(nu-1)/2)*g,z=B.z+(j-(nv-1)/2)*g,c=Math.hypot(x-B.x,z-B.z)*.6-(z-B.z)*.12-n/(6*k+3)*.7-hi*.12;if(c>=bc)continue;
  if(O.some(q=>hi+.04<q.y1&&hi+.7>q.y0&&cdist(q,x,z)<hw+.04))continue;bc=c;best={x,y:hi,z}}
 return best}
/* where it is pressed flat on A's real surface near the point cp, on the side toward (nx,nz) turned a little to us: {p, n}: the middle of its
   back, a finger clear of everything under it. null: there is nothing there to press it on */
function pressOn(A,cp,nx,nz,hw){const l0=Math.hypot(nx,nz)||1;let x=nx/l0,z=nz/l0+.9;const l=Math.hypot(x,z)||1;x/=l;z/=l;const N=41,g=.05,k=Math.round(hw/g),F=PATCH.field(PATCH.tris(A),cp,[z,0,-x],[0,1,0],[x,0,z],N,N,g,g),c0=(N-1)/2;let best=null,bc=1e9,d0=-1e9;
 for(let j=-2;j<3;j++)for(let i=-2;i<3;i++)d0=Math.max(d0,F[(c0+j)*N+c0+i]);
 for(let j=k;j<N-k;j++)for(let i=k;i<N-k;i++){if(cp[1]+(j-c0)*g<.36)continue;let d=-1e9,n=0,s=0;for(let b=-k;b<=k;b++)for(let a=-k;a<=k;a++){const f=F[(j+b)*N+i+a];if(f>-1e8){if(f>d)d=f;n++;s+=f}}
  const full=(2*k+1)*(2*k+1);if(n<full*.4)continue;const c=Math.hypot(i-c0,j-c0)*g*.8+(d-s/n)*1.6+(1-n/full)*.8+(d0>-1e8?Math.abs(d-d0)*.5:0);if(c<bc){bc=c;best={i,j,d}}}
 if(!best||best.d>1.6)return null;const a=(best.i-c0)*g,d=best.d+.07;return{p:[cp[0]+z*a+x*d,cp[1]+(best.j-c0)*g,cp[2]-x*a+z*d],n:[x,0,z]}}
/* ============ BUILD ============ */
function build(scene,spec,sc,fx,opt){T=MD3.T;opt=opt||{};
 const SCT=String(sc&&sc.t||"")+" "+String(sc&&sc.s||""),
  LQ=/الماء|ماء|مويه|موية|المطر|ماطر|غرق|المغسلة|الأنبوب|يقطر|السيل/.test(SCT)?0x6fc3ff:/الحليب|حليب/.test(SCT)?0xf4f4ee:/الشاي|شاي|كرك/.test(SCT)?0x9a3c12:/القهوة|قهوة|الدلة/.test(SCT)?0x6b3e1a:/عصير/.test(SCT)?0xff9a2a:/الزيت|زيت/.test(SCT)?0xe8b830:null;
 const dark=(spec.objects||[]).some((o,i)=>i===(spec.focus|0)&&o.st==="off"&&/chandelier|lamp|lamp_post|fuse_box/.test(o.k));
 const env=MD3.env(scene,spec.place||"desert",spec.time||"day",spec.weather||"clear",fx,false,new Set((spec.objects||[]).map(o=>o.k)),spec.side);
 const ctx={fx,sand:env.sand,dust:env.dust||env.sand,soft:spec.place==="desert"||spec.place==="beach",liq:LQ,place:spec.place};
 const W={env,ctx,A:[],all:[],spec,dark,ST,RES,scene,focus:null,hero:null};
 const fam=k=>SSPEC.FAMOF[k]||"misc";
 // every model's look and rhythm (skin, wool, shreds, its animation phase) seeded by the scene itself: the same on every build and device
 let h0=2166136261;for(const ch of SCT+"|"+(spec.objects||[]).map(o=>o.k).join(",")){h0^=ch.charCodeAt(0);h0=Math.imul(h0,16777619)>>>0}
 (spec.objects||[]).forEach((o,i)=>{let I;try{I=MD3.inst(Object.assign({},o,{fx:o.fx,seed:(h0+i*7919)%1000003+1}),ctx)}catch(e){return}
  const F=fam(o.k),A={i,o,I,k:o.k,fam:F,per:F==="person",ani:F==="animal",x:ST.ox+(+o.x||0)*ST.kx,z:ST.oz+(+o.z||0)*ST.kz,y:0,yaw:0,w:F==="vehicle"?9:F==="person"?1:F==="animal"?1.3:1.6,riders:[],sup:null,st0:o.st,core:i===(spec.focus|0)};if(o.up!=null)A.up=A.y=+o.up;else if(I.R&&I.R.up)A.up=A.y=I.R.up*I.g.scale.y;if(A.up){I.up=A.up;I.g.position.y=A.y}
  I.g.scale.setScalar(Math.max(.35,Math.min(2.4,+o.s||1)));scene.add(I.g);W.A.push(A);W.all.push(A)});
 if(!W.A.length){const I=MD3.inst({k:"crate",st:"idle",seed:7},ctx);scene.add(I.g);const A={i:0,o:{k:"crate",st:"idle"},I,k:"crate",fam:"misc",per:false,ani:false,x:ST.ox,z:0,y:0,yaw:0,w:1.6,riders:[],sup:null,st0:"idle",core:true};W.A.push(A);W.all.push(A)}
 const byI=i=>W.A.find(A=>A.i===i);W.focus=byI(spec.focus|0)||W.A[0];W.focus.core=true;
 // the disaster's core (what any version of the scene must show) is never dropped
 (spec.core||[]).forEach(c=>{const [ks,ss]=c.split("@"),K=ks.split("/"),S=ss?ss.split("/"):null;W.A.forEach(A=>{if((K.includes(A.k)||K.includes(A.fam))&&(!S||S.includes(A.st0)))A.core=true})});
 W.A.forEach(A=>{if(A.o.to!=null){const t=byI(A.o.to);if(t)A.to=t}});
 /* supports: o.on names what it stands/sits on; a sitting person next to a seat sits ON it */
 W.A.forEach(A=>{let S=A.o.on!=null?byI(A.o.on):null;
  if(!S&&A.per&&A.st0==="sit"){let bd=1.9;W.A.forEach(B=>{if(B!==A&&SEAT.test(B.k)&&!B.riders.length){const d=Math.hypot(B.x-A.x,B.z-A.z);if(d<bd){bd=d;S=B}}})}
  // (what stands on the board that lies on the table is on the table too, on top of the board; in the car, up the escalator, in the slot: «at» says where on it, exactly)
  if(S&&S.sup&&!A.per&&S.sup!==A){A.over=S;S=S.sup}
  if(S&&S!==A&&!S.sup&&A.o.at){A.sup=S;S.riders.push(A);A.at=A.o.at.map(Number);A.dx=A.at[0];A.dz=A.at[2];return}
  if(S&&S!==A&&!S.sup){A.sup=S;S.riders.push(A);A.wx=A.x-S.x;A.wz=A.z-S.z;A.dx=Math.max(-.6,Math.min(.6,A.x-S.x))*.4;A.dz=Math.max(-.4,Math.min(.4,A.z-S.z))*.3}});(W.focus.sup||W.focus).fix=true;if(W.focus.sup)W.focus.sup.core=true;
 // (what is built into the wall of this side of the place is there, whatever the line says: the door in its doorway, the lift in its shaft)
 if(env.slots)W.A.forEach(A=>{const s=env.slots[A.k];if(!s||A.o.v||A.sup||/^(fallen|flying)$/.test(A.st0))return;const sx=s[0]-A.x,sz=s[1]-A.z;A.x=s[0];A.z=s[1];A.o=Object.assign({},A.o,{rot:(s[2]||0)*180/Math.PI});A.fix=A.slot=true;env.slots[A.k]=null;if(env.wall!=null&&A.z<env.wall+.62)W.nook={x:A.x,z:A.z};
  // (and what is going on in front of it moves with it, a third of the way: nobody watches a lift from the other end of the hall)
  if(A===W.focus||A===W.focus.sup)W.A.forEach(B=>{if(B===A||B.sup||B.slot)return;B.x+=sx*.6;B.z+=sz*.3;B.o=Object.assign({},B.o,{x:(B.x-ST.ox)/ST.kx,z:(B.z-ST.oz)/ST.kz})})});
 /* turn: things keep the spec's turn; people face what the scene is about, turned a little toward the camera so we see their faces */
 W.faceYaw=(A,x,z)=>{if(+A.o.rot)return(+A.o.rot)*Math.PI/180;const f=A.to||W.focus;if(f===A||A.sup)return 0;let dx=f.x-x,dz=f.z-z;const d=Math.hypot(dx,dz)||1;if(LYING.test(A.st0)){const q=W.lie==null?.26:W.lie;return A.st0==="sleep"&&dx<0?Math.PI-q:q}/* (whoever lies on the ground lies across the picture, his feet toward what it is about, his head a little nearer to us; a faint always shows its face) */dx=dx/d*.55;dz=dz/d*.55+.45;return Math.atan2(dx,dz)};
 W.A.slice().sort((a,b)=>(a.per?1:0)-(b.per?1:0)).forEach(A=>{const r=(+A.o.rot||0)*Math.PI/180;if(!A.per){A.yaw=A.ani&&!r?(A.x<W.focus.x?0:Math.PI):r;return}
  if(A.at){A.yaw=r+A.sup.yaw;return}if(A.sup&&SEAT.test(A.sup.k)){A.yaw=A.sup.yaw;return}if(r){A.yaw=r;return}A.yaw=W.faceYaw(A,A.x,A.z)});
 W.A.forEach(A=>{if(!A.at)return;const c=Math.cos(A.sup.yaw),q=Math.sin(A.sup.yaw);A.dx=A.at[0]*c+A.at[2]*q;A.dz=-A.at[0]*q+A.at[2]*c;if(!A.per)A.yaw=(+A.o.rot||0)*Math.PI/180+A.sup.yaw});
 // how high each sitter's seat is (on the real model, where he will sit): his legs are measured, and shown, for that height
 W.A.forEach(A=>{if(!A.per||!A.sup)return;const S=A.sup,g=S.I.g;g.position.set(S.x,0,S.z);g.rotation.y=S.yaw;const x=A.x,z=A.z;A.x=S.x+A.dx;A.z=S.z+A.dz;A.I.R.seat=seatOf(A,rideY(W,A));A.x=x;A.z=z});
 const runs=A=>String(spec.beats||"").split(";").some(b=>{const m=b.replace(/^\s*&\s*/,"").trim().match(/^(\S+)\s+(run|chase)\b\s*(\S*)/);return m&&[m[1],m[2]==="chase"?m[3]:""].some(k=>k&&(k==="focus"?A===W.focus:k===A.k||k===A.fam))});
 /* measure every footprint over all the states/poses this round can show */
 W.A.forEach(A=>{const I=A.I,st=A.st0;let fp=null;
  let sl=null;
  // a person keeps room for what they hold (standing, their state, sitting); every other pose in a film is checked at its moment
  if(A.per){const L=new Set(A.at?["stand",st]:A.sup?["sit",st==="sleep"?"sleep":"sit"]:["stand",st,RES.calm[st]||"stand"]),nm=p=>p==="sit"&&!A.sup?"sitf":p;
   L.forEach(p=>{if(!p||LYING.test(p)&&!LYING.test(st))return;const q=poseBox(I,nm(p));fp=uni(fp,q.all);sl=uniS(sl,q.sl)});
   // (and for the way into it: his arms fly up as he is startled)
   if(!A.sup&&!LYING.test(st)&&!/^(sit|sitf|stand|stuck|run|walk)$/.test(st))sl=uniS(sl,blendSl(I,nm(RES.calm[st]||"stand"),st));
   // falling down (or getting up) sweeps the space between standing and lying
   if(LYING.test(st)&&!A.sup){const c0=nm(RES.calm[st]||"stand");sl=uniS(sl,blendSl(I,c0,st));sl=uniS(sl,blendSl(I,st,nm(RES.ok[st]||"stand")))}}
  else{const L=new Set([st,RES.calm[st]||"idle",RES.ok[st]||"idle",RES.bad[st]||st]);if(A.ani)["idle","run","angry"].forEach(x=>L.add(x));L.forEach(s=>{const q=stateBox(I,s);fp=uni(fp,q.all);sl=uniS(sl,q.sl)});
   if(!A.ani)[[RES.calm[st]||st,st],[st,RES.ok[st]||st],[st,RES.bad[st]||st]].forEach(([a,b])=>{if(a!==b)sl=uniS(sl,morphSl(A,a,b))});
   // an animal that is going to run off turns round first: it has the room for that
   if(A.ani&&!A.sup&&runs(A)){const rd=s=>{const r=Math.max(-s.x0,s.x1,.3);return Object.assign({},s,{z0:Math.min(s.z0,-r),z1:Math.max(s.z1,r)})};sl=sl.map(s=>s&&rd(s));fp=rd(fp)}I.set(st)}
  // (the piece of wall it hangs on stands on the floor under it: nobody walks through that)
  if(I.R&&I.R.block){const q=I.R.block,k=I.g.scale.x;sl=sl.slice();A.wall={x0:q[0]*k,x1:q[1]*k,z0:q[2]*k,z1:q[3]*k,y0:-A.y,y1:.3};sl[0]=sl[0]?uni(sl[0],A.wall):A.wall}
  A.fp=fp;A.sl=sl});
 // (things on a table stand where the scene says, side by side, not all in its middle)
 W.A.forEach(A=>{if(!A.sup||A.per||A.at||SEAT.test(A.sup.k)||A.sup.per||A.wx==null)return;const f=A.sup.fp,g=A.fp,k=/^round_table$|^tray$/.test(A.sup.k)?.7:.94,lx=Math.max(0,(f.x1-f.x0)/2*k-(g.x1-g.x0)/2),lz=Math.max(0,(f.z1-f.z0)/2*k-(g.z1-g.z0)/2);A.dx=Math.max(-lx,Math.min(lx,A.wx));A.dz=Math.max(-lz,Math.min(lz,A.wz))});
 // a person can never be smaller than a person-sized cylinder; nobody is thinner than a hand
 const fat=b=>{if(!b)return;if(b.x1-b.x0<.3){const c=(b.x0+b.x1)/2;b.x0=c-.15;b.x1=c+.15}if(b.z1-b.z0<.3){const c=(b.z0+b.z1)/2;b.z0=c-.15;b.z1=c+.15}};W.A.forEach(A=>{fat(A.fp);A.sl.forEach(fat)});
 // (somebody asleep in front of a tent: if his lying across leaves no room for something, he lies straighter, then feet to us)
 {const all=W.A.slice(),was=all.map(A=>[A.x,A.z,A.yaw,A.riders.slice()]),lie=all.some(A=>A.per&&!A.sup&&LYING.test(A.st0));let best=null;
  for(const q of lie?[.26,0,1.32]:[null]){W.lie=q;W.A=all.slice();all.forEach((A,i)=>{[A.x,A.z,A.yaw]=was[i];A.riders=was[i][3].slice();A.out=0;A.I.g.visible=true;if(q!=null&&A.per&&!A.sup&&LYING.test(A.st0)&&!+A.o.rot)A.yaw=W.faceYaw(A,A.x,A.z)});
   solve(W);if(!best||W.lost.length<best.n)best={n:W.lost.length,q,A:W.A,lost:W.lost,at:all.map(A=>[A.x,A.z,A.yaw,A.riders,A.out])};if(!best.n)break}
  if(W.lie!==best.q||W.A!==best.A){W.lie=best.q;W.A=best.A;W.lost=best.lost;all.forEach((A,i)=>{[A.x,A.z,A.yaw,A.riders,A.out]=best.at[i];A.I.g.visible=!A.out})}}
 W.A.forEach(A=>{A.I.g.position.set(A.x,A.y,A.z);A.I.g.rotation.y=A.yaw});
 W.A.forEach(A=>{A.I.g.position.y=A.y;if(A.sup){A.y=rideY(W,A);A.I.g.position.y=A.y}});
 // what hangs over somebody (or over the table) drips on him: how far down his head is, and the floor
 W.A.forEach(A=>{const d=A.I.R&&A.I.R.drip;if(!d){if(A.up){const t0=A.I.t0;A.I.set(A.st0);A.I.t0=t0}return}const x=A.x+d[0]*Math.cos(A.yaw)+d[2]*Math.sin(A.yaw),z=A.z-d[0]*Math.sin(A.yaw)+d[2]*Math.cos(A.yaw);let B=null,bd=1.5;W.A.forEach(b=>{if(b===A||b.sup||FLAT.test(b.k))return;const q=Math.hypot(b.x-x,b.z-z);if(q<bd){bd=q;B=b}});
  const to=B?{x:B.x,z:Math.max(z-.35,Math.min(z+.3,B.z))}:{x,z},top=B?(B.per?headY(B.I,B.st0==="sit"&&!B.sup?"sitf":B.st0)+.42:B.fp.y1):.1,dx=to.x-A.x,dz=to.z-A.z,c=Math.cos(A.yaw),q=Math.sin(A.yaw);
  A.I.under={x:dx*c-dz*q,z:dx*q+dz*c,y0:d[1],h:Math.max(.3,A.y+d[1]-top),fl:A.y+d[1],w:.34};A.wet=B;const t0=A.I.t0;A.I.set(A.st0);A.I.t0=t0});
 W.CLIMB=CLIMB;W.SEAT=SEAT;W.FLAT=FLAT;W.box=(A,pad)=>box(A,pad);W.body=(A,pad)=>body(A,pad);W.slabs=(A,pad,x,z,a)=>slabs(A,pad,x,z,a);W.sepA=sepA;W.surf=surf;W.pressOn=(A,cp,nx,nz,hw)=>pressOn(A,cp,nx,nz,hw||.28);W.restOn=(A,hw,y)=>restOn(W,A,hw||.33,y==null?2.6:y);W.seatOf=seatOf;W.approach=(T,sp,psl,gap,ign,air)=>approach(W,T,sp,psl,gap,ign,air);W.poseSl=(I,p)=>bigSl(I,poseBox(I,p).sl);W.headP=(A,p)=>headP(A.I,p);W.LYING=LYING;W.headY=(A,p)=>(A.y||0)+headY(A.I,p==='sit'&&!A.sup?'sitf':p);W.blendSl=(I,a,b)=>bigSl(I,blendSl(I,a,b));
 // a pose as the hero gets into it: the pose itself and the way there from standing (and back)
 W.actSl=(I,p)=>bigSl(I,p==="stand"?poseBox(I,p).sl:uniS(uniS(poseBox(I,p).sl,blendSl(I,"stand",p)),blendSl(I,p,"stand")));
 // (I.gk: he has grown (or shrunk) in the middle of the film, and from then on he is measured so. W.raw: as he was built)
 const bigSl=(I,sl)=>{const k=I.gk;if(!k||k===1||W.raw||!sl)return sl;return CF.tfSl(sl,{s:[k,k,k],rx:0,rz:0,y:0}).sl};W.obbR=obbR;
 W.stateSl=(A,st)=>{A.stc=A.stc||new Map();if(!A.stc.has(st)){const keep=A.I.st,t0=A.I.t0;A.stc.set(st,stateBox(A.I,st).sl);A.I.set(keep);A.I.t0=t0}return A.stc.get(st)};W.topAt=topAt;W.floorY=floorY;W.rideY=A=>rideY(W,A);W.sep=sep;W.cdist=cdist;W.ext=ext;W.obb=obb;
 W.nav=null;W.grid=ign=>grid(W,ign);W.path=(a,b,ign,rr)=>path(W,a,b,ign,rr);W.reach=(a,b,ign)=>reach(W,a,b,ign);W.free=(x,z,r,ign)=>free(W,x,z,r,ign);W.spot=(A,o)=>spot(W,A,o);W.spots=(A,o)=>spots(W,A,o);W.seen=(x,z,ign)=>seen(W,x,z,ign);W.standOn=(T,psl,a,ign,sit)=>standOn(W,T,psl,a,ign,sit);W.morphSl=(A,a,b)=>morphSl(A,a,b);W.posedFree=(x,z,a,psl,ign,y)=>posedFree(W,x,z,a,psl,ign,y);W.clear=(x0,z0,x1,z1,r,ign)=>segClear(W,x0,z0,x1,z1,r,ign);
 W.ray=ray;
 // (the top of everything that belongs to it at x, z, the sand heaped round it too)
 W.rayAll=(A,x,y,z)=>{if(!RC.r){RC.r=new T.Raycaster();RC.o=new T.Vector3();RC.d=new T.Vector3(0,-1,0)}A.I.g.updateMatrixWorld(true);RC.o.set(x,y,z);RC.r.set(RC.o,new T.Vector3(0,-1,0));const h=RC.r.intersectObject(A.I.g,true).find(q=>q.object.isMesh&&!q.object.isInstancedMesh&&vis(q.object,A.I.g));return h?h.point.y:null};
W.put=[];/* what he put down on the floor (cine3d-film.js) */
 W.dispose=()=>{W.all.forEach(A=>{scene.remove(A.I.g);if(A.I.R&&A.I.R.dispose)A.I.R.dispose()});env.dispose()};
 return W}
/* where a rider's wrapper goes: on top of its support's real surface (a person sits with the hips on it) */
/* (a lift: how high its cabin's floor is in that state) */
const floorY=(S,st)=>S.I.R&&S.I.R.floorY?S.I.R.floorY(st)*S.I.g.scale.y:0;
function rideY(W,A){const S=A.sup;if(!S)return A.up||0;if(A.at)return S.y+A.at[1]+floorY(S,S.I.st);const top=A.over&&!A.over.out&&cdist(box(A.over),A.x,A.z)<.02?Math.max(topAt(S,A.x,A.z),topAt(A.over,A.x,A.z)):topAt(S,A.x,A.z);if(!A.per)return Math.max(0,top-.01);
 const p=A.pose||A.st0,k=A.I.bs*A.I.g.scale.y;return Math.max(0,top-k*(p==="sitf"?.03:p==="sit"?.38:p==="sleep"||p==="faint"?.05:0))}
/* the seat's height above the floor, in the sitter's own units (his feet reach down for it) */
const seatOf=(A,y)=>Math.max(0,y)/(A.I.bs*A.I.g.scale.y||1);
/* ---- the layout solver ---- */
function solve(W){const Z0=W.env.wall!=null?Math.max(ST.z0,W.env.z0!=null?W.env.z0:W.env.wall+.08):ST.z0,L=W.A,roots=()=>L.filter(A=>!A.sup&&!A.out);
 const place=()=>L.forEach(A=>{if(A.sup){A.x=A.sup.x+A.dx;A.z=A.sup.z+A.dz}});
 const mem=R=>[R].concat(R.riders.filter(q=>!q.out));
 const clampR=R=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;mem(R).forEach(A=>{const B=box(A);const ex=ext(B,1,0),ez=ext(B,0,1);x0=Math.min(x0,B.x-ex);x1=Math.max(x1,B.x+ex);z0=Math.min(z0,B.z-ez);z1=Math.max(z1,B.z+ez)});
  let dx=0,dz=0;if(x0<ST.x0)dx=ST.x0-x0;else if(x1>ST.x1)dx=ST.x1-x1;if(z0<Z0)dz=Z0-z0;else if(z1>ST.z1)dz=ST.z1-z1;if(x1-x0>ST.x1-ST.x0)dx=(ST.x0+ST.x1)/2-(x0+x1)/2;if(z1-z0>ST.z1-Z0)dz=(Z0+ST.z1)/2-(z0+z1)/2;R.x+=dx;R.z+=dz;return dx||dz};
 const gap=(a,b)=>a.per||b.per||a.ani||b.ani?.2:.12;
 // nobody stands between the audience and the disaster: whoever is right in front of it (his body across its width, up to 4 m
 // towards us) steps aside, a little each round, so the camera always has a clear view of it from the open side of the set
 // (and nobody is lost behind it: whoever it would hide, seen from there, comes out to the side he is nearer to)
 const FC=W.focus,topOf=A=>(A.y||0)+(A.per?A.I.h*A.I.g.scale.x*(LYING.test(A.st0)?.36:/^(sit|sitf)$/.test(A.st0)?.8:1):A.sl.reduce((m,q)=>q?Math.max(m,q.y1):m,0)),
 openView=()=>{let mv=0;if(!FC||FC.out)return 0;const f=body(FC),fx=ext(f,1,0),own=mem(FC),ft=topOf(FC);
  roots().forEach(r=>{if(r===FC||r.fix||!(r.per||r.ani)||own.includes(r))return;const b=body(r),bx=ext(b,1,0),dz=b.z-f.z,back=dz<-.35&&dz>-5&&topOf(r)-dz*.3<ft+.25;if(!back&&(dz<.35||dz>(FC.slot?6:4)))return;
   const over=Math.min(b.x+bx,f.x+fx)-Math.max(b.x-bx,f.x-fx);if(over<=(back?bx*.5:.05))return;const dir=(b.x-f.x||((r.i&1)?1:-1))>=0?1:-1;r.x+=dir*Math.min(.12,over);mv=1});return mv};
 const run=()=>{let worst=0;for(let it=0;it<160;it++){place();let moved=openView();const R=roots();worst=0;
   for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j];if(FLAT.test(a.k)||FLAT.test(b.k))continue;let m=null;
    for(const p of mem(a))for(const q of mem(b)){const g=gap(p,q)/2,s=sepA(p,q,g,g);if(s&&(!m||s.o>m.o))m=s}
    if(!m)continue;worst=Math.max(worst,m.o);const wa=a.fix?1e6:a.w,wb=b.fix?1e6:b.w,ka=wb/(wa+wb),kb=wa/(wa+wb),o=m.o+.01;
    // break ties sideways so two things on the same spot never push straight through each other
    let nx=m.nx,nz=m.nz;if(Math.abs(nz)>.9&&it%2)nx+=(b.x>=a.x?.35:-.35);const n=Math.hypot(nx,nz)||1;nx/=n;nz/=n;
    a.x-=nx*o*ka;a.z-=nz*o*ka;b.x+=nx*o*kb;b.z+=nz*o*kb;moved=1}
   R.forEach(r=>{if(!r.fix&&clampR(r))moved=1});if(!moved)break}place();return worst};
 let w=run();
 // still crowded: move whoever is in the worst clash to the nearest free spot on the stage (people still face the scene)
 const home=A=>({x:ST.ox+(+A.o.x||0)*ST.kx,z:ST.oz+(+A.o.z||0)*ST.kz});
 const clashOf=()=>{let worst=null;const R=roots();for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j];if(FLAT.test(a.k)||FLAT.test(b.k))continue;
   for(const p of mem(a))for(const q of mem(b)){const g=gap(p,q)/2,s=sepA(p,q,g,g);if(s&&s.o>.02&&(!worst||s.o>worst.o))worst={o:s.o,a,b}}}return worst};
 const reseat=c=>{const h=home(c),M=mem(c);let best=null;
  for(let x=ST.x0+.3;x<=ST.x1-.3;x+=.4)for(let z=Z0+.25;z<=ST.z1-.1;z+=.35){const dx=x-c.x,dz=z-c.z,yaw=c.per&&!c.sup?W.faceYaw(c,x,z):c.yaw;let ok=true;
   for(const p of M){const px=p.x+dx,pz=p.z+dz,py=p===c?yaw:p.yaw,B=obb(p,px,pz,py);if(B.x-ext(B,1,0)<ST.x0||B.x+ext(B,1,0)>ST.x1||B.z-ext(B,0,1)<Z0||B.z+ext(B,0,1)>ST.z1){ok=false;break}
    const SP=slabs(p,0,px,pz,py);for(const q of L){if(q.out||M.includes(q)||FLAT.test(q.k))continue;const m=sepA(null,q,0,gap(p,q),SP);if(m&&m.o>0){ok=false;break}}if(!ok)break}
   if(ok){const sc=Math.hypot(x-h.x,z-h.z);if(!best||sc<best.sc)best={x,z,yaw,sc,dx,dz}}}
  if(!best)return false;M.forEach(p=>{p.x+=best.dx;p.z+=best.dz});c.yaw=best.yaw;M.forEach(p=>{if(p!==c&&p.sup===c&&SEAT.test(c.k))p.yaw=c.yaw});return true};
 for(let k=0;w>.02&&k<6;k++){const cl=clashOf();if(!cl)break;const order=[cl.a,cl.b].filter(A=>!A.fix).sort((p,q)=>(p.core?1:0)-(q.core?1:0)||p.w-q.w);let moved=false;
  for(const c of order){c.fix=true;const keep=L.map(A=>[A.x,A.z,A.yaw]);if(reseat(c)){moved=true;w=run();if(w<=.02){c.fix=false;break}}L.forEach((A,i)=>{[A.x,A.z,A.yaw]=keep[i]});c.fix=false}
  if(!moved)break;if(w<=.02)break}
 // nowhere at all: leave out the least important extras (never the disaster's core), the bulkiest first, until everything fits;
 // then whoever still finds a place comes back in, the smallest first
 const bulk=A=>{const B=box(A);return ext(B,1,0)*ext(B,0,1)},see=(c,o)=>{c.out=o;c.riders.forEach(r=>{r.out=o});c.I.g.visible=!o};
 // (a gap a few centimetres short of the full one is no reason to lose anything)
 for(let k=0;w>.07&&k<12;k++){const c=L.filter(A=>!A.core&&!A.out&&!A.sup).sort((a,b)=>(b.o.by?2:0)+(b.per?0:1)-((a.o.by?2:0)+(a.per?0:1))||bulk(b)-bulk(a))[0];if(!c)break;see(c,1);w=run()}
 L.filter(A=>A.out&&!A.sup).sort((a,b)=>bulk(a)-bulk(b)).forEach(c=>{const keep=L.map(A=>[A.x,A.z,A.yaw]),h=home(c);see(c,0);c.x=h.x;c.z=h.z;const f=L.filter(A=>A!==c&&!A.sup&&!A.fix);f.forEach(A=>A.fix=1);if(reseat(c)&&run()<=.02){f.forEach(A=>A.fix=0);w=0;return}f.forEach(A=>A.fix=0);
  L.forEach((A,i)=>{[A.x,A.z,A.yaw]=keep[i]});c.x=h.x;c.z=h.z;if((w=run())<=.02)return;see(c,1);L.forEach((A,i)=>{[A.x,A.z,A.yaw]=keep[i]});w=run()});
 W.A=L.filter(A=>!A.out);W.A.forEach(A=>A.riders=A.riders.filter(r=>!r.out));
 // persons never stand in the walking lane in front
 W.lost=L.filter(A=>A.out).map(A=>A.k)}
/* ---- walking: a grid over the stage (cells .25), obstacles grown by the walker's radius ---- */
const GC=.25,GX0=-11.4,GZ0=-4.9,GNX=92,GNZ=40;
// everything a walker (3.6 m tall) can bump into; at shoulder and head height he is still .75 wide (his head top alone is narrow)
// (the slabs of somebody who has not moved are worked out once)
const zb=W=>W.env&&W.env.wall!=null?W.env.wall+.62:ST.z0-.3;
const low=A=>{const q=A._lo,y=A.y||0;if(q&&q.x===A.x&&q.z===A.z&&q.a===A.yaw&&q.y===y&&q.sl===A.sl)return q.v;const v=slabs(A).filter(s=>s.y0<3.62);A._lo={x:A.x,z:A.z,a:A.yaw,y,sl:A.sl,v};return v};
const obst=(W,ign)=>{const B=[];for(const A of W.A)if(!FLAT.test(A.k)&&!(ign&&ign.includes(A)))for(const s of low(A))B.push(s);if(W.put)B.push(...W.put);B.zb=zb(W);return B};
const rOf=(s,r)=>s.y0<3?r:s.y0<3.5?Math.min(r,.78):Math.min(r,.5);
function grid(W,ign,rr){const r=(rr||ST.r)+.06,B=obst(W,ign),g=new Uint8Array(GNX*GNZ);
 for(let j=0;j<GNZ;j++)for(let i=0;i<GNX;i++){const x=GX0+(i+.5)*GC,z=GZ0+(j+.5)*GC;let b=x<-11.2||x>11.2||z<B.zb||z>4.6?1:0;if(!b)for(const q of B)if(cdist(q,x,z)<rOf(q,r)){b=1;break}g[j*GNX+i]=b}
 return g}
const cell=(x,z)=>[Math.max(0,Math.min(GNX-1,Math.floor((x-GX0)/GC))),Math.max(0,Math.min(GNZ-1,Math.floor((z-GZ0)/GC)))];
function free(W,x,z,r,ign){r=r==null?ST.r:r;return freeOf(obst(W,ign),x,z,r)}
function freeOf(B,x,z,r){if(x<-11.2||x>11.2||z<(B.zb==null?ST.z0-.3:B.zb)||z>4.6)return false;for(const s of B){const d=rOf(s,r),dx=x-s.x,dz=z-s.z,m=s.hx+s.hz+d;if(dx*dx+dz*dz<m*m&&cdist(s,x,z)<d)return false}return true}
function segClear(W,x0,z0,x1,z1,r,ign,B){B=B||obst(W,ign);const n=Math.max(2,Math.ceil(Math.hypot(x1-x0,z1-z0)/.12));for(let k=0;k<=n;k++){const u=k/n;if(!freeOf(B,x0+(x1-x0)*u,z0+(z1-z0)*u,r))return false}return true}
/* can he get from a to b at all? (every cell of the grid he can reach from a, found once) */
function reach(W,a,b,ign){const key=(ign||[]).map(A=>A.i).sort().join(",")+"|"+(W.gen||0),[si,sj]=cell(a.x,a.z),[gi,gj]=cell(b.x,b.z),s=sj*GNX+si,e=gj*GNX+gi;W.gc=W.gc&&W.gc.size<500?W.gc:new Map();let g=W.gc.get(key);if(!g){g=grid(W,ign);W.gc.set(key,g)}
 const k2="r"+key+"|"+s;let V=W.gc.get(k2);if(!V){V=new Uint8Array(GNX*GNZ);const Q=[s];V[s]=1;const fr=n=>n===s||!g[n];
  while(Q.length){const n=Q.pop(),ci=n%GNX,cj=n/GNX|0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=ci+di,nj=cj+dj;if(ni<0||nj<0||ni>=GNX||nj>=GNZ)continue;const m=nj*GNX+ni;if(V[m]||!fr(m)||di&&dj&&(!fr(cj*GNX+ni)||!fr(nj*GNX+ci)))continue;V[m]=1;Q.push(m)}}
  W.gc.set(k2,V)}
 if(V[e])return true;const fr=n=>n===s||!g[n];for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=gi+di,nj=gj+dj;if(ni<0||nj<0||ni>=GNX||nj>=GNZ||!V[nj*GNX+ni])continue;if(di&&dj&&(!fr(gj*GNX+ni)||!fr(nj*GNX+gi)))continue;return true}return false}
/* A* on the grid, then the path is pulled tight (straight lines wherever the walker fits) */
// (rr: a slimmer walker, a fox slipping between a tent rope and a plate)
// (people turn round and move their arms after a way past them is chosen: he keeps a hand's breadth more from everything when that is no long way round)
const plen=(a,L)=>{let n=0,o=a;for(const q of L){n+=Math.hypot(q.x-o.x,q.z-o.z);o=q}return n};
function path(W,a,b,ign,rr){if(rr)return path0(W,a,b,ign,rr);const w=path0(W,a,b,ign,ST.r+.14);if(w&&plen(a,w)<Math.hypot(b.x-a.x,b.z-a.z)*1.3+1)return w;const n=path0(W,a,b,ign);return w&&(!n||plen(a,w)<plen(a,n)+1.5)?w:n}
function path0(W,a,b,ign,rr){const key=(ign||[]).map(A=>A.i).sort().join(",")+"|"+(W.gen||0)+(rr?"|"+rr:"");W.gc=W.gc&&W.gc.size<500?W.gc:new Map();let g0=W.gc.get(key);if(!g0){g0=grid(W,ign,rr);W.gc.set(key,g0)}const g=g0.slice(),[si,sj]=cell(a.x,a.z),[gi,gj]=cell(b.x,b.z),N=GNX*GNZ,s=sj*GNX+si,e=gj*GNX+gi;g[s]=0;g[e]=0;
 const G=new Float32Array(N).fill(1e9),P=new Int32Array(N).fill(-1),C=new Uint8Array(N),H=[];G[s]=0;
 const h=n=>{const dx=Math.abs(n%GNX-gi),dz=Math.abs((n/GNX|0)-gj);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
 const push=(n,f)=>{H.push([f,n]);let i=H.length-1;while(i){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}};
 const pop=()=>{const top=H[0],last=H.pop();if(H.length){H[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<H.length&&H[l][0]<H[m][0])m=l;if(r<H.length&&H[r][0]<H[m][0])m=r;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return top};
 push(s,h(s));let found=false;
 while(H.length){const [,n]=pop();if(C[n])continue;C[n]=1;if(n===e){found=true;break}const ci=n%GNX,cj=n/GNX|0;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=ci+di,nj=cj+dj;if(ni<0||nj<0||ni>=GNX||nj>=GNZ)continue;const m=nj*GNX+ni;if(g[m]||C[m])continue;if(di&&dj&&(g[cj*GNX+ni]||g[nj*GNX+ci]))continue;
   const c=G[n]+(di&&dj?1.414:1);if(c<G[m]){G[m]=c;P[m]=n;push(m,c+h(m))}}}
 if(!found)return null;const pts=[];for(let n=e;n>=0;n=P[n])pts.push({x:GX0+(n%GNX+.5)*GC,z:GZ0+((n/GNX|0)+.5)*GC});pts.reverse();pts[0]={x:a.x,z:a.z};pts[pts.length-1]={x:b.x,z:b.z};
 const out=[pts[0]],B=obst(W,ign);let k=0;while(k<pts.length-1){let j=pts.length-1;for(;j>k+1;j--)if(segClear(W,pts[k].x,pts[k].z,pts[j].x,pts[j].z,rr||ST.r,ign,B))break;out.push(pts[j]);k=j}return out}
/* a free spot to stand at, next to an actor, facing it: in front first (the camera sees the hero's face), then its sides */
function spot(W,A,o){const L=spots(W,A,Object.assign({},o,{n:1}));if(L.length)return L[0];const B=body(A),x=Math.max(-9,Math.min(9,B.x));return{x,z:ST.lane,yaw:Math.atan2(B.x-x,B.z-ST.lane),far:1}}
/* every good place to stand next to an actor, best first (in front first: the camera sees the hero's face) */
/* how well a place is seen from out front: the share of the camera's usual directions from which somebody standing there is not hidden
   (his waist and his feet) by whoever stands between him and us */
function seen(W,x,z,ign,dirs){let n=0;dirs=dirs||[-26,-9,9,26];const L=[];for(const A of W.A){if(FLAT.test(A.k)||ign&&ign.includes(A))continue;const B=obb(A,A.x,A.z,A.yaw,0),r=Math.hypot(B.hx,B.hz);if(B.z+r<z+.3||Math.abs(B.x-x)>r+4)continue;L.push(slabs(A))}
 if(!L.length)return 1;for(const d of dirs){const a=d*Math.PI/180,sx=Math.sin(a),cz=Math.cos(a);
  for(const [y0,w] of[[1.5,.6],[.45,.4]]){let ok=true;for(let r=.7;r<6.6&&ok;r+=.45){const px=x+sx*r,pz=z+cz*r,h=y0+r*.25;for(const S of L){for(const s of S)if(s.y0<h&&s.y1>h&&cdist(s,px,pz)<.12){ok=false;break}if(!ok)break}}if(ok)n+=w}}
 return n/dirs.length}
function spots(W,A,o){o=o||{};const B=body(A),d=o.d==null?.55:o.d,from=o.from,ign=o.ign||[],av=o.avoid||[],n=o.n||12,out=[];const C=[];
 for(let k=0;k<24;k++){const a=k/24*Math.PI*2,dx=Math.sin(a),dz=Math.cos(a),e=ext(B,dx,dz)+ST.r+d,x=B.x+dx*e,z=B.z+dz*e;
  // (beside it, a touch behind if it is low: he works on it with his face to us, and it hides nothing of him)
  let sc=Math.abs(dz-(B.y1<1.35?-.3:-.02))*2+(dz<-.6&&B.y1>1.35?B.y1>1.9?4:3:0)+(dz>.7?.8:0)+(o.side?-o.side*dx:0);if(from)sc+=Math.hypot(from.x-x,from.z-z)*.42+(B.y1>1.35&&dz<-.25?1.1:0);if(z>3.4)sc+=4;
  // (elbow room: not squeezed in next to somebody, if there is another place)
  for(const Q of W.A)if((Q.per||Q.ani)&&Q!==A&&Q.sup!==A&&!ign.includes(Q)){const q=cdist(body(Q),x,z);if(q<1.7)sc+=(1.7-Math.max(0,q))*2.4}
  // (seen from where the lens will stand: on the side he looks to)
  const dl=Math.max(-38,Math.min(38,Math.atan2(-dx,-dz)*180/Math.PI*.42));sc+=(1-seen(W,x,z,[A].concat(A.riders||[]),[dl-14,dl-5,dl+5,dl+14]))*4.5;C.push({x,z,sc,yaw:Math.atan2(-dx,-dz)})}
 // also clear of anyone who is somewhere else by then (o.avoid: points with a radius)
 C.sort((p,q)=>p.sc-q.sc);for(const c of C){if(out.length>=n)break;if(free(W,c.x,c.z,ST.r,ign)&&av.every(q=>Math.hypot(c.x-q.x,c.z-q.z)>=q.r+ST.r)&&(!from||reach(W,from,c,ign)))out.push(c)}
 return out}
/* a posed body (slabs psl) at x,z turned to a: does it touch anything? */
/* (what stands in the row of cupboards, or in the wall, is free where it stands: straight out to the front, or up over what is beside it) */
const nook=(W,x,z,y)=>{const n=W.nook;return!!n&&z>=n.z-.05&&(Math.abs(x-n.x)<.25||(y||0)>1.7&&Math.abs(x-n.x)<4)};
function posedFree(W,x,z,a,psl,ign,y){const HS=psl.map((b,k)=>b?Object.assign(obbR(b,x,z,a,0,y||0),{k}):null).filter(Boolean);if(x<-11.2||x>11.2||z<zb(W)&&!nook(W,x,z,y)||z>4.6)return false;
 for(const A of W.A){if(FLAT.test(A.k)||ign&&ign.includes(A))continue;const m=sepA(null,A,0,0,HS);if(m&&m.o>.005)return false}
 if(W.put&&W.put.length){const m=sepA(null,null,0,0,HS,W.put);if(m&&m.o>.005)return false}return true}
/* where the hero stands to act on T: from sp, along the line to T, as close as the posed hero (slabs psl, turned to face T) can get
   without touching anything (its hands meet T's surface), then backed off by gap; never through anything */
function approach(W,T,sp,psl,gap,ign,air){const dx=T.x-sp.x,dz=T.z-sp.z,L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L;
 const at=d=>({x:sp.x+ux*d,z:sp.z+uz*d}),pos=d=>{const p=at(d),a=Math.atan2(T.x-p.x,T.z-p.z);return psl.map((b,k)=>b?Object.assign(obbR(b,p.x,p.z,a,0,0),{k}):null).filter(Boolean)},hit=d=>{const p=at(d),HS=pos(d);
  if(p.x<-11.2||p.x>11.2||p.z<(W.env&&W.env.wall!=null?W.env.wall+.4:ST.z0-.3)||p.z>4.6)return 2;for(const A of W.A){if(FLAT.test(A.k)||ign&&ign.includes(A))continue;const m=sepA(null,A,0,0,HS);if(m&&m.o>.005)return A===T?1:2}return 0};
 let d=0;if(hit(0)){for(d=-.1;d>-2.6&&hit(d);d-=.1);if(hit(d))return null}else{let lo=0,hi=Math.min(L,4);if(!hit(hi))lo=hi;else{for(let i=0;i<14;i++){const m=(lo+hi)/2;if(hit(m))hi=m;else lo=m}}d=lo}
 // back off: never closer than gap to the surface, and only as far as the way is free
 let e=d-gap;for(let k=0;k<20&&hit(e);k++)e-=.1;if(hit(e))return null;const p=at(e);
 if(!air)for(let u=0;u<=1.001;u+=.1){const q=at(e*u);if(!free(W,q.x,q.z,.62,ign))return null}   // (air: he does not walk there, a ladder takes him up)
 // (short: how far his hands still are from it, or from what it stands on, when something else stopped him)
 let far=d;const own=[T].concat(T.sup||[]),reach=q=>{const HS=pos(q);return own.some(A=>{const m=sepA(null,A,0,0,HS);return m&&m.o>.005})};while(far<L&&far<d+3&&!reach(far+.1))far+=.1;
 return{x:p.x,z:p.z,yaw:Math.atan2(T.x-p.x,T.z-p.z),d:e,short:far-d}}
/* standing (or sitting) ON a thing: a flat place on its real top, nothing of the thing itself around the body (rays on its meshes),
   and nothing else touching the posed hero up there; in front first */
function ray(A,ox,oy,oz,dx,dy,dz,far){if(!RC.r){RC.r=new T.Raycaster();RC.o=new T.Vector3();RC.d=new T.Vector3(0,-1,0)}RC.o.set(ox,oy,oz);const d=new T.Vector3(dx,dy,dz).normalize();RC.r.set(RC.o,d);RC.r.far=far;
 const h=RC.r.intersectObject(A.I.model,true).find(q=>q.object.isMesh&&vis(q.object,A.I.g)&&!q.object.userData.nb);RC.r.far=Infinity;return h||null}
function standOn(W,T,psl,a,ign,sitting){T.I.g.updateMatrixWorld(true);const B=body(T);let best=null;
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const lx=i/4*Math.max(0,B.hx-.25),lz=j/4*Math.max(0,B.hz-.25),x=B.x+lx*B.c+lz*B.s,z=B.z-lx*B.s+lz*B.c;
  const ys=[[0,0],[.28,0],[-.28,0],[0,.28],[0,-.28]].map(([u,v])=>{const h=ray(T,x+u,30,z+v,0,-1,0,40);return h?h.point.y:-1});if(ys.some(y=>y<.2))continue;
  const top=Math.max(...ys);if(top-Math.min(...ys)>.12||top>2.6)continue;
  // nothing of the thing itself within his whole width up there (a cart's basket, a crate's rim, a sofa's back: he would stand inside it)
  let blocked=false;for(const hh of sitting?[.2,.5,1.1]:[.2,.5,1.1,2.1]){for(let k=0;k<12&&!blocked;k++){const an=k/12*Math.PI*2;if(ray(T,x,top+hh,z,Math.sin(an),0,Math.cos(an),.92))blocked=true}if(blocked)break}if(blocked)continue;
  if(!posedFree(W,x,z,a,psl,[T].concat(ign||[]),Math.max(0,top-(sitting?.38:0))))continue;   // (sitting, his hips are on it, not his feet)
  const sc=Math.hypot(lx,lz)*.3-(B.s*lx*0+(-lx*B.s+lz*B.c)*0)-(z-B.z)*.6;if(!best||sc<best.sc)best={x,z,y:top,sc}}
 return best}
/* the same for a person: the boxes he is made of, in his own pose */
function surfP(A,x,y,z){const I=A.I,p=A.st0==="sit"&&!A.sup?"sitf":A.st0,g=I.g,L=Math.hypot(A.x-x,A.z-z)||1,dx=(A.x-x)/L,dz=(A.z-z)/L,s=[I.R._ps,I.R._lp,I.R._bf,I.R.G,I.R.G2];let best=1e9;
 I.R._ps=p;I.R._bf=I.R.G=I.R.G2=null;PPL.meas=1;PPL.pose(I.R,p,.2,0);PPL.meas=0;[I.R._ps,I.R._lp,I.R._bf,I.R.G,I.R.G2]=s;g.position.set(A.x,A.y||0,A.z);g.rotation.y=A.yaw;
 const N=new T.Matrix4(),o=new T.Vector3(),d=new T.Vector3();eachBox(I,(m,q)=>{N.copy(m).invert();o.set(x,y,z).applyMatrix4(N);d.set(x+dx,y,z+dz).applyMatrix4(N).sub(o);let a=-1e9,b=1e9;
  for(const[k,i]of[["x",0],["y",2],["z",4]]){if(Math.abs(d[k])<1e-9){if(o[k]<q[i]||o[k]>q[i+1])return;continue}let u=(q[i]-o[k])/d[k],v=(q[i+1]-o[k])/d[k];if(u>v)[u,v]=[v,u];a=Math.max(a,u);b=Math.min(b,v)}
  if(a<=b&&b>0&&a<best)best=Math.max(0,a)});return best<L+3?{d:best,p:[x+dx*best,y,z+dz*best]}:null}
/* the real surface of an actor seen from a point, along the line to its centre at height y (a ray onto its meshes) */
function surf(A,x,y,z){if(A.per)return surfP(A,x,y,z);if(!RC.r){RC.r=new T.Raycaster();RC.o=new T.Vector3();RC.d=new T.Vector3(0,-1,0)}A.I.g.updateMatrixWorld(true);const dx=A.x-x,dz=A.z-z,L=Math.hypot(dx,dz)||1,d=new T.Vector3(dx/L,0,dz/L);
 RC.o.set(x,y,z);RC.r.set(RC.o,d);RC.r.far=L+3;const h=RC.r.intersectObject(A.I.model,true).find(q=>q.object.isMesh&&vis(q.object,A.I.g)&&!q.object.userData.nb);RC.r.far=Infinity;
 return h?{d:h.distance,p:[h.point.x,h.point.y,h.point.z]}:null}
return{build,ST,RES,UPR,POSES,SEAT,CLIMB,SWAY,FLAT,BANDS,boxOf,slabsOf,poseBox,stateBox,sep,sepA,cdist,ext,obbR,approach,uni,uniS,reset:()=>{PB=new Map()}}})();
